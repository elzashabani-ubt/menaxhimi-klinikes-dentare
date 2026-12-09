const repo = require('../repositories/settingsRepository');

const ALLOWED = [
  'clinic_name', 'tagline', 'hero_eyebrow', 'hero_title', 'hero_subtitle', 'hero_image',
  'phone', 'email', 'address', 'hours', 'map_query', 'facebook_url', 'instagram_url',
  'about_title', 'about_text', 'about_image',
];

exports.get = () => repo.getAll();

exports.update = async (data) => {
  for (const key of ALLOWED) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      await repo.upsert(key, String(data[key] ?? '').slice(0, 3000));
    }
  }
  return repo.getAll();
};