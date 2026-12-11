from decimal import Decimal, ROUND_HALF_UP

def to_inr_decimal(amount: float | str | int | Decimal) -> Decimal:
    """
    Quantizes any input to 2 decimal places using standard financial round-half-up.
    Guarantees exact Rupee & Paisa precision.
    """
    if amount is None:
        return Decimal("0.00")
    dec_val = Decimal(str(amount))
    return dec_val.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

def format_inr_display(amount: Decimal | float) -> str:
    """
    Formats a numeric amount into Indian numbering representation: ₹1,25,000.00
    """
    val = float(to_inr_decimal(amount))
    is_negative = val < 0
    val = abs(val)

    parts = f"{val:.2f}".split(".")
    integer_part = parts[0]
    decimal_part = parts[1]

    if len(integer_part) > 3:
        last_three = integer_part[-3:]
        remaining = integer_part[:-3]
        # Group remaining digits by pairs of 2
        groups = []
        while remaining:
            groups.append(remaining[-2:])
            remaining = remaining[:-2]
        groups.reverse()
        formatted_int = ",".join(groups) + "," + last_three
    else:
        formatted_int = integer_part

    sign = "-" if is_negative else ""
    return f"{sign}₹{formatted_int}.{decimal_part}"
