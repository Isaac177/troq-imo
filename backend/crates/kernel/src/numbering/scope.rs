#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum NumberScope {
    Reservation,
    Post,
    Property,
    Settlement,
    Case,
    Document,
    PlanPayment,
    CreditPurchase,
    Owner,
    Application,
    PostRevision,
    ClaimStatement,
    Amendment,
    LedgerEntry,
    OperationsTask,
    Conversation,
}

impl NumberScope {
    pub const ALL: [NumberScope; 16] = [
        NumberScope::Reservation,
        NumberScope::Post,
        NumberScope::Property,
        NumberScope::Settlement,
        NumberScope::Case,
        NumberScope::Document,
        NumberScope::PlanPayment,
        NumberScope::CreditPurchase,
        NumberScope::Owner,
        NumberScope::Application,
        NumberScope::PostRevision,
        NumberScope::ClaimStatement,
        NumberScope::Amendment,
        NumberScope::LedgerEntry,
        NumberScope::OperationsTask,
        NumberScope::Conversation,
    ];

    pub const fn code(self) -> &'static str {
        match self {
            NumberScope::Reservation => "RESERVATION",
            NumberScope::Post => "POST",
            NumberScope::Property => "PROPERTY",
            NumberScope::Settlement => "SETTLEMENT",
            NumberScope::Case => "CASE",
            NumberScope::Document => "DOCUMENT",
            NumberScope::PlanPayment => "PLAN_PAYMENT",
            NumberScope::CreditPurchase => "CREDIT_PURCHASE",
            NumberScope::Owner => "OWNER",
            NumberScope::Application => "APPLICATION",
            NumberScope::PostRevision => "POST_REVISION",
            NumberScope::ClaimStatement => "CLAIM_STATEMENT",
            NumberScope::Amendment => "AMENDMENT",
            NumberScope::LedgerEntry => "LEDGER_ENTRY",
            NumberScope::OperationsTask => "OPERATIONS_TASK",
            NumberScope::Conversation => "CONVERSATION",
        }
    }

    pub const fn letter(self) -> char {
        match self {
            NumberScope::Reservation => 'R',
            NumberScope::Post => 'A',
            NumberScope::Property => 'P',
            NumberScope::Settlement => 'S',
            NumberScope::Case => 'C',
            NumberScope::Document => 'D',
            NumberScope::PlanPayment => 'T',
            NumberScope::CreditPurchase => 'X',
            NumberScope::Owner => 'O',
            NumberScope::Application => 'J',
            NumberScope::PostRevision => 'V',
            NumberScope::ClaimStatement => 'E',
            NumberScope::Amendment => 'M',
            NumberScope::LedgerEntry => 'L',
            NumberScope::OperationsTask => 'Q',
            NumberScope::Conversation => 'H',
        }
    }
}
