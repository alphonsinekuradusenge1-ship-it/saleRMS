# Sales Record Management System (SRMS) - Entity Relationship Diagram

## Entities and Attributes

| Entity   | Attributes |
|----------|------------|
| Customer | customerNumber (PK), firstName, lastName, telephone, address |
| Product  | productCode (PK), productName, quantitySold, unitPrice |
| Sale     | invoiceNumber (PK), customerNumber (FK), productCode (FK), salesDate, paymentMethod, totalAmountPaid, quantity |

## Relationships

1. **Customer → Sale** (One-to-Many)
   - One customer can make many sales.
   - `Sale.customerNumber` is a **foreign key** referencing `Customer.customerNumber`.

2. **Product → Sale** (One-to-Many)
   - One product can appear in many sales.
   - `Sale.productCode` is a **foreign key** referencing `Product.productCode`.

## ERD Diagram

```mermaid
erDiagram
    CUSTOMER ||--o{ SALE : makes
    PRODUCT ||--o{ SALE : includes

    CUSTOMER {
        int customerNumber PK
        string firstName
        string lastName
        string telephone
        string address
    }

    PRODUCT {
        string productCode PK
        string productName
        int quantitySold
        decimal unitPrice
    }

    SALE {
        string invoiceNumber PK
        int customerNumber FK
        string productCode FK
        date salesDate
        string paymentMethod
        decimal totalAmountPaid
        int quantity
    }
```

## ASCII ERD

```
┌─────────────────────┐         ┌─────────────────────┐
│      CUSTOMER       │         │       PRODUCT       │
├─────────────────────┤         ├─────────────────────┤
│ PK customerNumber   │         │ PK productCode      │
│    firstName        │         │    productName      │
│    lastName         │         │    quantitySold     │
│    telephone        │         │    unitPrice        │
│    address          │         └──────────┬──────────┘
└──────────┬──────────┘                    │
           │                               │
           │ 1                             │ 1
           │                               │
           │ N                             │ N
           └──────────────┬────────────────┘
                          │
                ┌─────────▼─────────┐
                │       SALE        │
                ├───────────────────┤
                │ PK invoiceNumber  │
                │ FK customerNumber │
                │ FK productCode    │
                │    salesDate      │
                │    paymentMethod  │
                │    totalAmountPaid│
                │    quantity       │
                └───────────────────┘
```

## Key Design Notes

- **Primary Keys (PK):** Uniquely identify each record in its table.
- **Foreign Keys (FK):** Enforce referential integrity between Sale and its related Customer and Product.
- **quantitySold** on Product is updated automatically when sales are created, updated, or deleted.
- **ON DELETE RESTRICT** prevents removing customers or products that still have sales records.
