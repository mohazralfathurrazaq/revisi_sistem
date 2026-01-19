const BASE_URL = "http://localhost:4000/api/dashboard";

export const getDashboardSummary = async () => {
  const res = await fetch(`${BASE_URL}/home`);
  return res.json();
};

export const getAllSiswa = async () => {
  const res = await fetch(`${BASE_URL}/siswa`);
  return res.json();
};

/* ✅ GURU */
export const getAllGuru = async () => {
  const res = await fetch(`${BASE_URL}/guru`);
  return res.json();
};

/* ✅ KEHADIRAN */
export const getAllKehadiran = async () => {
  const res = await fetch(`${BASE_URL}/kehadiran`);
  return res.json();
};

export const getAllQR = async () => {
  const res = await fetch(`${BASE_URL}/qr`);
  return res.json();
};

export const getTodayQR = async () => {
  const res = await fetch(`${BASE_URL}/qr/today`);
  return res.json();
};

export const predictDiscipline = async () => {
  const res = await fetch(`${BASE_URL}/predict`, {
    method: "POST",
  });
  return res.json();
};

