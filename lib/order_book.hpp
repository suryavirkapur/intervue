#pragma once

#include <optional>

using Price = double;

class OrderBook {
public:
    std::optional<Price> best_bid() const;
    std::optional<Price> best_ask() const;

    // Returns (best_bid + best_ask) / 2, or std::nullopt if either side is missing.
    std::optional<Price> mid_price() const;
};
