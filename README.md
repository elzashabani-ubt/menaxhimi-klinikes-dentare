# DentaCare: Sistemi i Menaxhimit të Klinikës Dentare

Aplikacion web për menaxhimin e një klinike dentare: termine, pacientë, trajtime, receta, fatura, pagesa, raporte dhe faqe publike.

## Teknologjitë
- **Frontend:** React, Vite, React Router
- **Backend:** Node.js, Express, JWT, bcrypt
- **Databaza:** MySQL

## Instalimi

1. Instalo Node.js dhe XAMPP (ose MySQL).
2. Ndize **MySQL** (p.sh. nga XAMPP).
3. Krijo skedarin `backend/.env` sipas `backend/.env.example` (host, përdorues, fjalëkalim i databazës, `JWT_SECRET`).
4. Instalo varësitë:
   ```
   npm run setup
   ```
5. Krijo të dhënat fillestare:
   ```
   cd backend
   node database/seed.js
   node database/seed-demo.js
   ```

## Ndezja

Nga folderi kryesor:
```
npm run dev
```
- Frontend: http://localhost:5173
- Backend: http://localhost:5000 (ose porti në `.env`)

## Llogaritë demo

| Roli | Email | Fjalëkalimi |
|------|-------|-------------|
| Administrator | admin@clinic.com | Admin1234 |
| Dentist | dentist@clinic.com | Dentist1234 |
| Dentist | blerta@dentacare.com | Dentist1234 |
| Dentist | driton@dentacare.com | Dentist1234 |
| Recepsionist | reception@clinic.com | Reception1234 |
| Pacient | regjistrohet vetë te `/signup` | |

*Vetëm për zhvillim. Ndryshoji fjalëkalimet në prodhim.*

## Rolet dhe funksionet

**Administratori:** dashboard me grafikë, raporte, përdorues, shërbime, inventar, vlerësime, mesazhe, përmbajtja e faqes publike.

**Dentisti:** panel me terminet e sotme dhe të ardhshme, ndryshimi i statusit, trajtimet, shkrimi i recetave për pacientët e vet.

**Recepsionisti:** terminet e sotme, konfirmimi i termineve, pacientët, faturat dhe pagesa e shpejtë.

**Pacienti:** regjistrim online, rezervim termini (brenda orarit 08:00-20:00, e hënë-e shtunë), anulim, historiku, recetat, faturat dhe vlerësimi i dentistit.

## Struktura
```
backend/   route -> controller -> service -> repository
frontend/  faqe publike, panele sipas rolit
```