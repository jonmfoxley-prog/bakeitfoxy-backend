const express = require("express");
const cors = require("cors");
const Stripe = require("stripe");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const PRICE_MAP = {
  "foxy-millionaire": { name: "Foxy Millionaire", unit_amount: 2000 },
  "foxy-brownies": { name: "Foxy Brownies", unit_amount: 2000 },
  "heart-celebration-brownie": { name: "Heart Celebration Brownie", unit_amount: 2000 }
};

app.post("/create-checkout-session", async (req, res) => {
  try {
    const items = req.body.items;

    const line_items = items.map(item => {
      const product = PRICE_MAP[item.id];
      return {
        quantity: item.quantity,
        price_data: {
          currency: "gbp",
          unit_amount: product.unit_amount,
          product_data: { name: product.name }
        }
      };
    });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items,
      mode: "payment",
      success_url: "https://bakeitfoxy.co.uk/success.html",
      cancel_url: "https://bakeitfoxy.co.uk"
    });

    res.json({ url: session.url });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(3000, () => console.log("Server running on port 3000"));