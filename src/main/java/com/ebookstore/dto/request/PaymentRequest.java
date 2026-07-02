package com.ebookstore.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class PaymentRequest {

    @NotNull(message = "Payment method is required")
    private String paymentMethod;

    // For CREDIT_CARD / DEBIT_CARD
    private String cardLastFourDigits;

    // Simulated transaction id (in a real system this comes from payment gateway)
    @NotBlank(message = "Transaction ID is required")
    private String transactionId;

    public PaymentRequest() {}

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public String getCardLastFourDigits() { return cardLastFourDigits; }
    public void setCardLastFourDigits(String cardLastFourDigits) { this.cardLastFourDigits = cardLastFourDigits; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }
}

// Made with Bob
