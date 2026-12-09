const mongoose = require("mongoose");

const leadSchema = new mongoose.Schema(
  {
    form_type: {
      type: String,
      enum: ["contact", "quote", "career", "subscriber"],
      required: [true, "Form type is required"],
      index: true,
    },
    form_source: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
    page_url: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    full_name: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },
    brand_name: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
    email: {
      type: String,
      required: [true, "Email address is required"],
      lowercase: true,
      trim: true,
      maxlength: 180,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
      index: true,
    },
    country_code: {
      type: String,
      uppercase: true,
      trim: true,
      maxlength: 10,
      default: "",
    },
    country_name: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      maxlength: 30,
      default: "",
    },
    service_interest: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "",
    },
    budget_range: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },
    job_role: {
      type: String,
      trim: true,
      maxlength: 150,
      default: "",
    },
    portfolio_url: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    resume_path: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    message: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },
    status: {
      type: String,
      enum: ["new", "contacted", "shortlisted", "closed"],
      default: "new",
    },
    submitted_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Lead", leadSchema);