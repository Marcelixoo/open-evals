ALTER TABLE article
  ADD COLUMN predicted_material_composition text;

ALTER TABLE article
  ADD COLUMN real_material_composition text;

ALTER TABLE article
  ADD COLUMN predicted_fit text;

ALTER TABLE article
  ADD COLUMN real_fit text;