#include "order_book.hpp"

std::optional<Price> OrderBook::mid_price() const {
    auto bid = best_bid();
    auto ask = best_ask();
    if (bid && ask)
        return (*bid + *ask) / 2.0;
    return std::nullopt;
}
