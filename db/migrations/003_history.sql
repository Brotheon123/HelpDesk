-- Stage 2: ticket history. Run once against the helpdesk database.
CREATE TABLE dbo.TicketHistory (
    HistoryId    INT IDENTITY(1,1) CONSTRAINT PK_TicketHistory PRIMARY KEY,
    TicketId     INT NOT NULL
        CONSTRAINT FK_TicketHistory_Tickets REFERENCES dbo.Tickets (TicketId),
    ChangedById  INT NOT NULL
        CONSTRAINT FK_TicketHistory_Users REFERENCES dbo.Users (UserId),
    Field        VARCHAR(20) NOT NULL
        CONSTRAINT CK_TicketHistory_Field CHECK (Field IN ('Status', 'Assignee')),
    OldValue     NVARCHAR(100) NULL,
    NewValue     NVARCHAR(100) NOT NULL,
    ChangedAt    DATETIME2(0) NOT NULL CONSTRAINT DF_TicketHistory_ChangedAt DEFAULT SYSUTCDATETIME()
);

CREATE INDEX IX_TicketHistory_Ticket ON dbo.TicketHistory (TicketId, ChangedAt);
