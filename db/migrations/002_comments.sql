-- Stage 2: comments and internal notes. Run once against the helpdesk database.
CREATE TABLE dbo.TicketComments (
    CommentId   INT IDENTITY(1,1) CONSTRAINT PK_TicketComments PRIMARY KEY,
    TicketId    INT NOT NULL
        CONSTRAINT FK_TicketComments_Tickets REFERENCES dbo.Tickets (TicketId),
    AuthorId    INT NOT NULL
        CONSTRAINT FK_TicketComments_Users REFERENCES dbo.Users (UserId),
    Body        NVARCHAR(2000) NOT NULL,
    IsInternal  BIT NOT NULL CONSTRAINT DF_TicketComments_IsInternal DEFAULT 0,
    CreatedAt   DATETIME2(0) NOT NULL CONSTRAINT DF_TicketComments_CreatedAt DEFAULT SYSUTCDATETIME()
);

CREATE INDEX IX_TicketComments_Ticket ON dbo.TicketComments (TicketId, CreatedAt);
