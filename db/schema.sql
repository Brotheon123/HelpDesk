-- Help desk: Stage 1 schema (SQL Server)

CREATE TABLE dbo.Users (
    UserId        INT IDENTITY(1,1) CONSTRAINT PK_Users PRIMARY KEY,
    Email         NVARCHAR(254) NOT NULL CONSTRAINT UQ_Users_Email UNIQUE,
    DisplayName   NVARCHAR(100) NOT NULL,
    PasswordHash  NVARCHAR(255) NOT NULL,  -- bcrypt or argon2 hash, never plain text
    Role          VARCHAR(20)   NOT NULL
        CONSTRAINT DF_Users_Role DEFAULT 'Requester'
        CONSTRAINT CK_Users_Role CHECK (Role IN ('Requester', 'Agent', 'Admin')),
    IsActive      BIT           NOT NULL CONSTRAINT DF_Users_IsActive DEFAULT 1,
    CreatedAt     DATETIME2(0)  NOT NULL CONSTRAINT DF_Users_CreatedAt DEFAULT SYSUTCDATETIME()
);

CREATE TABLE dbo.Categories (
    CategoryId  INT IDENTITY(1,1) CONSTRAINT PK_Categories PRIMARY KEY,
    Name        NVARCHAR(50) NOT NULL CONSTRAINT UQ_Categories_Name UNIQUE,
    IsActive    BIT          NOT NULL CONSTRAINT DF_Categories_IsActive DEFAULT 1
);

CREATE TABLE dbo.Tickets (
    TicketId     INT IDENTITY(1,1) CONSTRAINT PK_Tickets PRIMARY KEY,
    Title        NVARCHAR(150) NOT NULL,
    Description  NVARCHAR(MAX) NOT NULL,
    CategoryId   INT NOT NULL
        CONSTRAINT FK_Tickets_Categories REFERENCES dbo.Categories (CategoryId),
    Priority     VARCHAR(10) NOT NULL
        CONSTRAINT DF_Tickets_Priority DEFAULT 'Medium'
        CONSTRAINT CK_Tickets_Priority CHECK (Priority IN ('Low', 'Medium', 'High', 'Urgent')),
    Status       VARCHAR(20) NOT NULL
        CONSTRAINT DF_Tickets_Status DEFAULT 'Open'
        CONSTRAINT CK_Tickets_Status CHECK (Status IN ('Open', 'InProgress', 'Resolved', 'Closed')),
    RequesterId  INT NOT NULL
        CONSTRAINT FK_Tickets_Requester REFERENCES dbo.Users (UserId),
    AssigneeId   INT NULL
        CONSTRAINT FK_Tickets_Assignee REFERENCES dbo.Users (UserId),
    CreatedAt    DATETIME2(0) NOT NULL CONSTRAINT DF_Tickets_CreatedAt DEFAULT SYSUTCDATETIME(),
    UpdatedAt    DATETIME2(0) NOT NULL CONSTRAINT DF_Tickets_UpdatedAt DEFAULT SYSUTCDATETIME()
    -- The API must set UpdatedAt on every change.
);

CREATE INDEX IX_Tickets_Requester ON dbo.Tickets (RequesterId, CreatedAt DESC);
CREATE INDEX IX_Tickets_Assignee  ON dbo.Tickets (AssigneeId, Status);
CREATE INDEX IX_Tickets_Status    ON dbo.Tickets (Status, CreatedAt DESC);

INSERT INTO dbo.Categories (Name)
VALUES (N'Hardware'), (N'Software'), (N'Network'), (N'Account Access'), (N'Other');
