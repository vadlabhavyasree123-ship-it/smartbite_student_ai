const express = require("express");
const cors = require("cors");

const app = express();

const PORT = 5000;

app.use(cors());
app.use(express.json());

// Home / test
app.get("/", (req, res) => {
    res.send("SmartBite Student AI Backend is Working!");
});

// Sample food database
const foods = [
    {
        id: 1,
        name: "Veg Meals",
        restaurant: "Student Meals Hub",
        price: 80,
        deliveryCharge: 10,
        category: "Meals"
    },
    {
        id: 2,
        name: "Masala Dosa",
        restaurant: "Budget Bites",
        price: 70,
        deliveryCharge: 10,
        category: "Breakfast"
    },
    {
        id: 3,
        name: "Chicken Rice",
        restaurant: "Budget Bites",
        price: 130,
        deliveryCharge: 10,
        category: "Rice"
    },
    {
        id: 4,
        name: "Curd Rice",
        restaurant: "Student Meals Hub",
        price: 60,
        deliveryCharge: 10,
        category: "Meals"
    },
    {
        id: 5,
        name: "Idly",
        restaurant: "Budget Bites",
        price: 50,
        deliveryCharge: 8,
        category: "Breakfast"
    }
];

// Get all foods
app.get("/api/foods", (req, res) => {
    res.json(foods);
});

// Budget-based recommendation
app.post("/api/recommendations", (req, res) => {

    const monthlyBudget = Number(req.body.monthlyBudget);
    const monthlyOrders = Number(req.body.monthlyOrders);

    if (
        !monthlyBudget ||
        !monthlyOrders ||
        monthlyBudget <= 0 ||
        monthlyOrders <= 0
    ) {
        return res.status(400).json({
            message: "Please enter a valid monthly budget and number of orders."
        });
    }

    // Maximum recommended spending per order
    const targetPerOrder = Math.floor(
        monthlyBudget / monthlyOrders
    );

    // Calculate total price including delivery
    const recommendations = foods
        .map(food => ({
            ...food,
            totalPrice: food.price + food.deliveryCharge
        }))
        .sort(
            (a, b) =>
                Math.abs(a.totalPrice - targetPerOrder) -
                Math.abs(b.totalPrice - targetPerOrder)
        );

    res.json({
        monthlyBudget,
        monthlyOrders,
        targetPerOrder,
        recommendations
    });
});

// Start server
app.listen(PORT, () => {
    console.log(
        `SmartBite Student AI backend running at http://localhost:${PORT}`
    );
});