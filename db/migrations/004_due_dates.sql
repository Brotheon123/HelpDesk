-- Stage 2: due dates based on priority. Run once against the helpdesk database.
-- SQL Server calculates DueAt, so existing tickets get one too.
ALTER TABLE dbo.Tickets ADD DueAt AS DATEADD(
    HOUR,
    CASE Priority WHEN 'Urgent' THEN 4 WHEN 'High' THEN 24 WHEN 'Medium' THEN 72 ELSE 168 END,
    CreatedAt
) PERSISTED;
