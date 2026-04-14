const mongoose = require("mongoose");

const serviceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Service title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Service description is required"],
      trim: true,
    },
    icon: {
      type: String,
      default: "fas fa-cogs",
    },
    image: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      lowercase: true,
    },
    features: {
      type: [String],
      default: [],
    },
    price: {
      type: String,
      default: "Contact us",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Service", serviceSchema);
