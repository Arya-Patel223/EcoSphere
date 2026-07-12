
-- Reseed data that was deleted when we removed the SQL-inserted demo users

-- Compliance issues
INSERT INTO compliance_issues (id, organization_id, audit_id, severity, description, owner_id, due_date, status) VALUES
('b0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000002', 'high', 'Fleet vehicle emissions exceeded quarterly target by 18%. Root cause analysis and corrective action plan required.', 'aaaaaaaa-0000-0000-0000-000000000002', '2024-12-31', 'open'),
('b0000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'medium', 'Policy acknowledgement completion rate below 80% threshold for Q4 2024 in Operations department.', 'aaaaaaaa-0000-0000-0000-000000000003', '2024-12-20', 'in_progress'),
('b0000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'low', 'Minor documentation gap in supplier ESG assessment records. Update required by next audit cycle.', 'aaaaaaaa-0000-0000-0000-000000000001', '2025-01-15', 'open')
ON CONFLICT (id) DO NOTHING;

-- Employee badges
INSERT INTO employee_badges (organization_id, employee_id, badge_id) VALUES
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000002'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000004'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000001'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000003'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000003', '60000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- Notifications
INSERT INTO notifications (organization_id, recipient_id, event_type, message) VALUES
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'compliance_issue_assigned', 'Fleet emissions compliance issue assigned to your team. Due: Dec 31, 2024.'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'audit_scheduled', 'Q1 2025 ESG Full Audit scheduled for January 20, 2025. Audited by KPMG Sustainability.'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'badge_awarded', 'Congratulations! You have been awarded the "Compliance Star" badge for your governance contributions.'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002', 'challenge_approved', 'Your "Go Paperless" challenge submission has been approved. 150 XP awarded!'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000003', 'policy_published', 'New D&I Policy published. Please acknowledge by April 1, 2024.');

-- Training records
INSERT INTO training_records (organization_id, employee_id, training_name, completed_at, status) VALUES
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'ESG Fundamentals & Reporting', '2024-03-15', 'completed'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', 'Anti-Corruption & Ethics', '2024-06-20', 'completed'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002', 'Carbon Accounting Basics', '2024-05-10', 'completed'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000002', 'ESG Reporting Framework (GRI)', NULL, 'in_progress'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000003', 'Safety & Environmental Compliance', '2024-04-08', 'completed'),
('00000000-0000-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000003', 'Diversity & Inclusion Workshop', NULL, 'assigned');
