-- 喵星（已去世）标签：猫档案可记录前往喵星的日期（选填，YYYY-MM-DD）。
-- 档案在健康状况下方显示「已于xxxx年xx月xx日前往喵星」；观察记录时间不得晚于该日期。
ALTER TABLE animals ADD COLUMN meow_star_date TEXT NOT NULL DEFAULT '';
DROP VIEW public_animals;
CREATE VIEW public_animals AS
SELECT a.rowid AS creation_order, a.id, a.name, a.category, a.species, a.features, a.personality, a.likes, a.gender, a.health, a.tags, a.meow_star_date, a.owner,
  CASE WHEN EXISTS (
    SELECT 1 FROM observations o WHERE o.photo = a.photo AND o.photo <> '' AND o.kind <> '日常观察'
  ) THEN '' ELSE a.photo END AS photo
FROM animals a
WHERE NOT EXISTS (
  SELECT 1 FROM observations o WHERE o.id = a.id AND o.animal_id = a.id AND o.kind <> '日常观察'
);