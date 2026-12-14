const $ = id => document.getElementById(id);

let user;
let editing = null;

const money = n => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
}).format(n);


// Display pages
function show(id) {
    for (const p of ['login', 'register', 'dashboard', 'goodbye']) {
        $(p).hidden = p !== id;
    }

    $('logout').hidden = id !== 'dashboard';
    $('error').textContent = '';
}


// API communication
async function api(url, method = 'GET', body) {

    const r = await fetch('/api/' + url, {
        method,
        headers: {
            'Content-Type': 'application/json'
        },
        ...(body ? { body: JSON.stringify(body) } : {})
    });

    if (!r.ok) {
        const e = await r.json().catch(() => ({}));
        throw Error(e.error || 'Request failed');
    }

    return r.json();
}


// Error handling
function run(fn) {
    return async e => {
        e?.preventDefault();

        $('error').textContent = '';

        try {
            await fn(e);
        } catch (err) {
            $('error').textContent = err.message;
        }
    };
}


// Retrieve form values
const formData = e =>
    Object.fromEntries(new FormData(e.target));


// Page navigation
$('toRegister').onclick = () => show('register');

$('toLogin').onclick =
$('back').onclick = () => show('login');


// Registration
$('registerForm').onsubmit = run(async e => {

    const b = formData(e);

    if (b.password !== b.confirm) {
        throw Error('Passwords do not match');
    }

    await api('register', 'POST', b);

    e.target.reset();

    show('login');

    $('error').textContent =
        'Account created. Please log in.';
});


// Login
$('loginForm').onsubmit = run(async e => {

    user = await api('login', 'POST', formData(e));

    e.target.reset();

    await dashboard();
});


// Reset transaction form
function reset() {

    editing = null;

    $('transactionForm').reset();

    $('formTitle').textContent = 'Add transaction';

    $('cancelEdit').hidden = true;
}

$('cancelEdit').onclick = reset;


// Dashboard
async function dashboard() {

    show('dashboard');

    $('greeting').textContent =
        'Hello, ' + user.name + '! 👋';

    $('today').textContent =
        new Date().toLocaleDateString('en-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

    await refresh();
}


// Create HTML elements
function node(tag, text, cls) {

    const el = document.createElement(tag);

    el.textContent = text;

    if (cls) {
        el.className = cls;
    }

    return el;
}


// Refresh dashboard
async function refresh() {

    const ts = await api('transactions');

    const sum = type => ts
        .filter(t => t.type === type)
        .reduce((s, t) =>
            s + Math.round(t.amount * 100), 0
        ) / 100;

    const inc = sum('Income');
    const exp = sum('Expense');

    $('income').textContent = money(inc);
    $('expense').textContent = money(exp);
    $('balance').textContent = money(inc - exp);

    $('chart').replaceChildren();

    if (!exp) {
        $('chart').textContent = 'No expenses yet.';
    }

    // Expense breakdown
    for (const c of [
        'Food',
        'Travel',
        'Shopping',
        'Education',
        'Salary',
        'Other'
    ]) {

        const n = ts
            .filter(t =>
                t.type === 'Expense' &&
                t.category === c
            )
            .reduce((s, t) => s + t.amount, 0);

        if (!n) continue;

        const bar = node('div', '', 'bar');
        const fill = node('div', '');

        fill.style.width =
            Math.min(100, n / exp * 100) + '%';

        bar.append(fill);

        $('chart').append(
            node('div', c + ' · ' + money(n)),
            bar
        );
    }

    // Transaction list
    $('list').replaceChildren();

    if (!ts.length) {
        $('list').textContent = 'No transactions yet.';
    }

    for (const t of ts.reverse()) {

        const row = node('div', '', 'line');

        const edit = node('button', 'Edit', 'secondary');

        const del = node('button', 'Delete', 'secondary');

        // Edit transaction
        edit.onclick = () => {

            editing = t.id;

            for (const k of [
                'title', 'amount', 'type', 'category'
            ]) {
                $('transactionForm').elements[k].value = t[k];
            }

            $('formTitle').textContent = 'Edit transaction';

            $('cancelEdit').hidden = false;
        };

        // Delete transaction
        del.onclick = run(async () => {

            if (confirm('Delete this transaction?')) {

                await api('transactions/' + t.id, 'DELETE');

                if (editing === t.id) {
                    reset();
                }

                await refresh();
            }
        });

        row.append(
            node(
                'span',
                t.title + ' · ' +
                t.category + ' · ' +
                new Date(t.date).toLocaleDateString('en-IN')
            ),
            node(
                'strong',
                (t.type === 'Income' ? '+' : '−') +
                money(t.amount),
                t.type === 'Income' ? 'green' : 'red'
            ),
            edit,
            del
        );

        $('list').append(row);
    }
}


// Add and update transactions
$('transactionForm').onsubmit = run(async e => {

    const data = formData(e);

    // IMPORTANT FIX: Convert string to number
    data.amount = Number(data.amount);

    await api(
        'transactions' + (editing ? '/' + editing : ''),
        editing ? 'PUT' : 'POST',
        data
    );

    reset();

    await refresh();
});


// Logout
$('logout').onclick = run(async () => {

    await api('logout', 'POST');

    $('bye').textContent =
        'See you soon, ' + user.name + '!';

    user = null;

    reset();

    $('list').replaceChildren();

    show('goodbye');
});


// Check existing login session
api('user')
    .then(u => {
        user = u;
        return dashboard();
    })
    .catch(() => show('login'));