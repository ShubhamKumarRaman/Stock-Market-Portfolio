const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
require("dotenv").config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

if (!process.env.DB_URL) {
  console.error("Missing DB_URL environment variable")
  process.exit(1)
}

mongoose.connect(process.env.DB_URL)
  .then(() => console.log("MongoDB connected"))
  .catch(err => {
    console.error("MongoDB connection error:", err)
    process.exit(1)
  })

const stockSchema = new mongoose.Schema({
  company: { type: String, required: true },
  description: String,
  initial_price: { type: Number, required: true },
  price_2002: Number,
  price_2007: Number,
  symbol: { type: String, required: true, unique: true },
})

const Stock = mongoose.model("Stock", stockSchema)

app.get("/api/stocks", async (req, res) => {
  try {
    const stocks = await Stock.find()
    res.json(stocks)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Internal Server Error" })
  }
})

app.post("/api/stocks", async (req, res) => {
  try {
    const {
      company,
      description,
      initial_price,
      price_2002,
      price_2007,
      symbol,
    } = req.body

    if (!company || !symbol || initial_price == null) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    const stock = new Stock({
      company,
      description,
      initial_price,
      price_2002,
      price_2007,
      symbol,
    })
    await stock.save()
    res.status(201).json({ message: "Stock added successfully" })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: "Duplicate symbol" })
    }
    console.error(error)
    res.status(500).json({ error: "Internal Server Error" })
  }
})

app.listen(PORT, () => {
  console.log(`Server is running on PORT ${PORT}`)
})