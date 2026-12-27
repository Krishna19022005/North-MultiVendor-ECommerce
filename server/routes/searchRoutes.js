
const express = require("express");
const router = express.Router();

const {
  searchProducts,
  getSearchFilters,
  getSearchSuggestions
} = require("../controllers/searchController");

// Public Routes
router.get("/products", searchProducts);

router.get("/filters", getSearchFilters);

router.get("/suggestions", getSearchSuggestions);

module.exports = router;
