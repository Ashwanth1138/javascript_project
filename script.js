// ==========================================
// SMARTSPEND EXPENSE TRACKER
// ==========================================


// Get HTML elements

const form =
    document.getElementById("transactionForm");

const description =
    document.getElementById("description");

const amount =
    document.getElementById("amount");

const type =
    document.getElementById("type");

const category =
    document.getElementById("category");

const date =
    document.getElementById("date");

const transactionList =
    document.getElementById("transactionList");

const search =
    document.getElementById("search");

const incomeElement =
    document.getElementById("income");

const expenseElement =
    document.getElementById("expense");

const balanceElement =
    document.getElementById("balance");

const message =
    document.getElementById("message");

const insight =
    document.getElementById("insight");

const analytics =
    document.getElementById("analytics");


// ==========================================
// LOAD DATA
// ==========================================

let transactions =
    JSON.parse(
        localStorage.getItem("smartSpendTransactions")
    ) || [];


let budget =
    Number(
        localStorage.getItem("smartSpendBudget")
    ) || 0;


// ==========================================
// SAVE DATA
// ==========================================

function saveData() {

    localStorage.setItem(
        "smartSpendTransactions",
        JSON.stringify(transactions)
    );

}


// ==========================================
// DASHBOARD CALCULATION
// ==========================================

function updateDashboard() {

    let totalIncome = 0;
    let totalExpense = 0;


    transactions.forEach(function(transaction) {

        if (transaction.type === "income") {

            totalIncome += transaction.amount;

        } else {

            totalExpense += transaction.amount;

        }

    });


    const balance =
        totalIncome - totalExpense;


    incomeElement.textContent =
        "₹" + totalIncome.toFixed(2);

    expenseElement.textContent =
        "₹" + totalExpense.toFixed(2);

    balanceElement.textContent =
        "₹" + balance.toFixed(2);


    updateBudget(totalExpense);

    updateAnalytics();

    generateInsight(
        totalIncome,
        totalExpense,
        balance
    );

}


// ==========================================
// ADD TRANSACTION
// ==========================================

form.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();


        const descriptionValue =
            description.value.trim();

        const amountValue =
            Number(amount.value);

        const typeValue =
            type.value;

        const categoryValue =
            category.value;

        const dateValue =
            date.value;


        // Validation

        if (
            descriptionValue === "" ||
            !Number.isFinite(amountValue) ||
            amountValue <= 0 ||
            typeValue === "" ||
            categoryValue === "" ||
            dateValue === ""
        ) {

            message.textContent =
                "❌ Please enter valid details.";

            message.style.color =
                "#dc2626";

            return;

        }


        // Create object

        const transaction = {

            id: Date.now(),

            description:
                descriptionValue,

            amount:
                amountValue,

            type:
                typeValue,

            category:
                categoryValue,

            date:
                dateValue

        };


        // Add transaction

        transactions.push(transaction);


        // Save

        saveData();


        // Reset form

        form.reset();


        message.textContent =
            "✅ Transaction added successfully!";

        message.style.color =
            "#16a34a";


        displayTransactions();

        updateDashboard();

    }
);


// ==========================================
// DISPLAY TRANSACTIONS
// ==========================================

function displayTransactions() {

    transactionList.innerHTML = "";


    const searchText =
        search.value.toLowerCase();


    const filtered =
        transactions.filter(function(transaction) {

            return (
                transaction.description
                    .toLowerCase()
                    .includes(searchText)
                ||
                transaction.category
                    .toLowerCase()
                    .includes(searchText)
            );

        });


    if (filtered.length === 0) {

        transactionList.innerHTML =
            "<p>No transactions found.</p>";

        return;

    }


    // Newest first

    filtered
        .slice()
        .reverse()
        .forEach(function(transaction) {


            const item =
                document.createElement("div");

            item.className =
                "transaction";


            const info =
                document.createElement("div");

            info.className =
                "transaction-info";


            const title =
                document.createElement("h3");

            title.textContent =
                transaction.description;


            const details =
                document.createElement("p");

            details.textContent =
                transaction.category +
                " • " +
                transaction.date;


            info.appendChild(title);

            info.appendChild(details);


            const right =
                document.createElement("div");

            right.className =
                "transaction-right";


            const money =
                document.createElement("strong");


            if (transaction.type === "income") {

                money.textContent =
                    "+ ₹" +
                    transaction.amount.toFixed(2);

                money.className =
                    "income-text";

            } else {

                money.textContent =
                    "- ₹" +
                    transaction.amount.toFixed(2);

                money.className =
                    "expense-text";

            }


            const deleteButton =
                document.createElement("button");

            deleteButton.textContent =
                "Delete";

            deleteButton.className =
                "delete-btn";


            deleteButton.addEventListener(
                "click",
                function() {

                    deleteTransaction(
                        transaction.id
                    );

                }
            );


            right.appendChild(money);

            right.appendChild(
                document.createElement("br")
            );

            right.appendChild(deleteButton);


            item.appendChild(info);

            item.appendChild(right);


            transactionList.appendChild(item);

        });

}


// ==========================================
// DELETE TRANSACTION
// ==========================================

function deleteTransaction(id) {

    transactions =
        transactions.filter(
            function(transaction) {

                return transaction.id !== id;

            }
        );


    saveData();

    displayTransactions();

    updateDashboard();

}


// ==========================================
// SEARCH
// ==========================================

search.addEventListener(
    "input",
    displayTransactions
);


// ==========================================
// BUDGET
// ==========================================

document
    .getElementById("budgetBtn")
    .addEventListener(
        "click",
        function() {

            const value =
                prompt(
                    "Enter your monthly budget:"
                );


            const budgetValue =
                Number(value);


            if (
                Number.isFinite(budgetValue) &&
                budgetValue > 0
            ) {

                budget =
                    budgetValue;


                localStorage.setItem(
                    "smartSpendBudget",
                    budget
                );


                updateDashboard();

            }

        }
    );


// ==========================================
// UPDATE BUDGET
// ==========================================

function updateBudget(totalExpense) {

    document.getElementById(
        "budgetAmount"
    ).textContent =
        "₹" + budget.toFixed(2);


    document.getElementById(
        "budgetSpent"
    ).textContent =
        "₹" + totalExpense.toFixed(2);


    if (budget <= 0) {

        document.getElementById(
            "progressBar"
        ).style.width = "0%";

        document.getElementById(
            "budgetMessage"
        ).textContent =
            "Set a monthly budget to start tracking.";

        return;

    }


    let percentage =
        (totalExpense / budget) * 100;


    if (percentage > 100) {

        percentage = 100;

    }


    document.getElementById(
        "progressBar"
    ).style.width =
        percentage + "%";


    if (totalExpense > budget) {

        document.getElementById(
            "budgetMessage"
        ).textContent =
            "⚠️ Budget exceeded! Try to reduce spending.";

    }

    else if (totalExpense >= budget * 0.8) {

        document.getElementById(
            "budgetMessage"
        ).textContent =
            "⚠️ You have used more than 80% of your budget.";

    }

    else {

        document.getElementById(
            "budgetMessage"
        ).textContent =
            "✅ You are within your monthly budget.";

    }

}


// ==========================================
// CATEGORY ANALYTICS
// ==========================================

function updateAnalytics() {

    analytics.innerHTML = "";


    const categoryTotals = {};


    transactions.forEach(
        function(transaction) {

            if (transaction.type === "expense") {

                if (
                    !categoryTotals[
                        transaction.category
                    ]
                ) {

                    categoryTotals[
                        transaction.category
                    ] = 0;

                }


                categoryTotals[
                    transaction.category
                ] += transaction.amount;

            }

        }
    );


    const values =
        Object.values(categoryTotals);


    if (values.length === 0) {

        analytics.innerHTML =
            "<p>No expense data available.</p>";

        return;

    }


    const maximum =
        Math.max(...values);


    Object.entries(categoryTotals)
        .sort(function(a, b) {

            return b[1] - a[1];

        })
        .forEach(
            function([categoryName, value]) {

                const percentage =
                    (value / maximum) * 100;


                const item =
                    document.createElement("div");

                item.className =
                    "analytics-item";


                const header =
                    document.createElement("div");

                header.className =
                    "analytics-header";


                header.innerHTML =
                    `<span>${categoryName}</span>
                     <strong>₹${value.toFixed(2)}</strong>`;


                const barBg =
                    document.createElement("div");

                barBg.className =
                    "analytics-bar-bg";


                const bar =
                    document.createElement("div");

                bar.className =
                    "analytics-bar";


                bar.style.width =
                    percentage + "%";


                barBg.appendChild(bar);

                item.appendChild(header);

                item.appendChild(barBg);

                analytics.appendChild(item);

            }
        );

}


// ==========================================
// SMART INSIGHT
// ==========================================

function generateInsight(
    income,
    expense,
    balance
) {

    if (transactions.length === 0) {

        insight.textContent =
            "Add transactions to receive smart spending insights.";

        return;

    }


    if (income === 0 && expense > 0) {

        insight.textContent =
            "💡 You have recorded expenses but no income yet. Add your income to understand your actual balance.";

        return;

    }


    if (expense > income) {

        insight.textContent =
            "🚨 Your expenses are higher than your income. Consider reducing unnecessary spending.";

        return;

    }


    const savings =
        income - expense;


    const savingPercentage =
        (savings / income) * 100;


    if (savingPercentage >= 30) {

        insight.textContent =
            "🌟 Excellent! You are saving more than 30% of your income. Keep maintaining this habit.";

    }

    else if (savingPercentage >= 15) {

        insight.textContent =
            "👍 Good job! You are maintaining a reasonable saving level.";

    }

    else {

        insight.textContent =
            "💡 Your savings are below 15%. Try reducing non-essential expenses.";

    }

}


// ==========================================
// DARK MODE
// ==========================================

document
    .getElementById("themeBtn")
    .addEventListener(
        "click",
        function() {

            document.body.classList.toggle("dark");


            if (
                document.body.classList.contains("dark")
            ) {

                this.textContent =
                    "☀️ Light Mode";

            } else {

                this.textContent =
                    "🌙 Dark Mode";

            }

        }
    );


// ==========================================
// CURRENT DATE
// ==========================================

const today =
    new Date();


document.getElementById(
    "currentDate"
).textContent =
    today.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );


// ==========================================
// GREETING
// ==========================================

const hour =
    today.getHours();


if (hour < 12) {

    document.getElementById(
        "greeting"
    ).textContent =
        "Good morning! Start your day financially smart.";

}

else if (hour < 18) {

    document.getElementById(
        "greeting"
    ).textContent =
        "Good afternoon! Keep tracking your spending.";

}

else {

    document.getElementById(
        "greeting"
    ).textContent =
        "Good evening! Review your spending today.";

}


// ==========================================
// INITIAL LOAD
// ==========================================

displayTransactions();

updateDashboard();