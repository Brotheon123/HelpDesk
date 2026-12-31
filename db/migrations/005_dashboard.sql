-- Stage 3: reporting dashboard. Run against the helpdesk database.
CREATE OR ALTER PROCEDURE dbo.GetDashboard
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Ticket counts by status
    SELECT Status, COUNT(*) AS Total FROM dbo.Tickets GROUP BY Status;

    -- 2. Overdue count and average hours from creation to the latest resolution
    SELECT
        (SELECT COUNT(*) FROM dbo.Tickets
         WHERE Status IN ('Open', 'InProgress') AND DueAt < SYSUTCDATETIME()) AS Overdue,
        (SELECT AVG(DATEDIFF(SECOND, t.CreatedAt, r.ResolvedAt) / 3600.0)
         FROM dbo.Tickets t
         JOIN (SELECT TicketId, MAX(ChangedAt) AS ResolvedAt
               FROM dbo.TicketHistory
               WHERE Field = 'Status' AND NewValue = N'Resolved'
               GROUP BY TicketId) r ON r.TicketId = t.TicketId
         WHERE t.Status IN ('Resolved', 'Closed')) AS AvgResolutionHours;

    -- 3. Unfinished tickets per assignee
    SELECT ISNULL(u.DisplayName, N'Unassigned') AS Name, COUNT(*) AS Total
    FROM dbo.Tickets t
    LEFT JOIN dbo.Users u ON u.UserId = t.AssigneeId
    WHERE t.Status IN ('Open', 'InProgress')
    GROUP BY u.UserId, u.DisplayName
    ORDER BY Total DESC, Name;
END;
GO
GRANT EXECUTE ON dbo.GetDashboard TO helpdesk_app;
