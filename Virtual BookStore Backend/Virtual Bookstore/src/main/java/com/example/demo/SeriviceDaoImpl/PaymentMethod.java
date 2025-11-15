package com.example.demo.SeriviceDaoImpl;


public enum PaymentMethod {
    COD("COD"),
    CARD("CARD"),
    DEBIT_CARD("DEBIT_CARD"),
    CREDIT_CARD("CREDIT_CARD"),
    PHONEPE("PHONEPE"),
    UPI("UPI"),
    NET_BANKING("NET_BANKING");

    private final String value;

    PaymentMethod(String value) {
        this.value = value;
    }

    public String getValue() {
        return value;
    }
}