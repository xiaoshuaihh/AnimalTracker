-- 特殊事件：提交者联系方式（选填，仅提交者本人与管理员可见）。
ALTER TABLE observations ADD COLUMN contact TEXT NOT NULL DEFAULT '';
