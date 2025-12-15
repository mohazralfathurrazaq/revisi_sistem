import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  StyleSheet,
  ScrollView,
  Platform,
  ActivityIndicator,
  Share,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { api } from "../utils/api";

export default function DisciplinePredictionScreen({ navigation }) {
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [kelas, setKelas] = useState("");
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [attendanceData, setAttendanceData] = useState(null);
  const [error, setError] = useState(null);

  const handleDateChange =
    (setDate, setShowPicker) => (event, selectedDate) => {
      setShowPicker(Platform.OS === "ios");
      if (selectedDate) {
        setDate(selectedDate);
      }
    };

  const handleRunPrediction = async () => {
    if (!startDate || !endDate) {
      Alert.alert("Peringatan", "Silakan pilih rentang tanggal");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const formattedStartDate = startDate.toISOString().split("T")[0];
      const formattedEndDate = endDate.toISOString().split("T")[0];
      const response = await api.post("/predict/predict-by-date", {
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        kelas: kelas.trim() || null,
      });

      if (response.data.success) {
        setResults(response.data.prediction || []);
        if (response.data.attendanceData)
          setAttendanceData(response.data.attendanceData);
      } else {
        setError(response.data.error || "Gagal melakukan prediksi");
      }
    } catch (err) {
      console.error("Error running prediction:", err);
      setError(
        err.response?.data?.error || "Terjadi kesalahan saat memprediksi"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = async () => {
    if (!startDate || !endDate) {
      Alert.alert("Peringatan", "Silakan pilih rentang tanggal");
      return;
    }
    try {
      const formattedStartDate = startDate.toISOString().split("T")[0];
      const formattedEndDate = endDate.toISOString().split("T")[0];
      const resp = await api.post(
        "/predict/export-attendance-csv",
        {
          startDate: formattedStartDate,
          endDate: formattedEndDate,
          kelas: kelas.trim() || null,
        },
        { responseType: "text" }
      );

      const csvText = resp.data;
      await Share.share({ title: "Attendance CSV", message: csvText });
    } catch (err) {
      console.error("Export CSV error:", err);
      Alert.alert("Error", err.response?.data?.error || "Gagal mengekspor CSV");
    }
  };

  const handlePredict = async () => {
    if (!startDate || !endDate) {
      Alert.alert("Peringatan", "Silakan pilih rentang tanggal");
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const formattedStartDate = startDate.toISOString().split("T")[0];
      const formattedEndDate = endDate.toISOString().split("T")[0];

      const response = await api.post("/predict/filter-by-date", {
        startDate: formattedStartDate,
        endDate: formattedEndDate,
        kelas: kelas.trim() || null,
      });

      if (response.data.success) {
        setAttendanceData(response.data.attendanceData || []);
        // Simpan data kehadiran saja
        setResults(null);
      } else {
        setError(response.data.error || "Gagal mendapatkan prediksi");
      }
    } catch (error) {
      console.error("Error during prediction:", error);
      setError(
        error.response?.data?.error || "Terjadi kesalahan saat memprediksi"
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    return date ? date.toISOString().split("T")[0] : "";
  };

  const renderPredictionTable = () => {
    if (!results || results.length === 0) {
      return <Text style={styles.noDataText}>Tidak ada data ditemukan</Text>;
    }

    return (
      <View style={styles.tableContainer}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableCell, styles.headerCell]}>NISN</Text>
          <Text style={[styles.tableCell, styles.headerCell]}>Nama</Text>
          <Text style={[styles.tableCell, styles.headerCell]}>Kelas</Text>
          <Text style={[styles.tableCell, styles.headerCell]}>Hadir</Text>
          <Text style={[styles.tableCell, styles.headerCell]}>Izin</Text>
          <Text style={[styles.tableCell, styles.headerCell]}>Alfa</Text>
          <Text style={[styles.tableCell, styles.headerCell]}>Prediksi</Text>
          <Text style={[styles.tableCell, styles.headerCell]}>%</Text>
        </View>
        <ScrollView>
          {results.map((item, index) => (
            <View key={item.nisn || index} style={styles.tableRow}>
              <Text style={styles.tableCell}>{item.nisn}</Text>
              <Text style={styles.tableCell}>{item.nama}</Text>
              <Text style={styles.tableCell}>{item.kelas}</Text>
              <Text style={styles.tableCell}>{item.hadir}</Text>
              <Text style={styles.tableCell}>{item.izin}</Text>
              <Text style={styles.tableCell}>{item.alfa}</Text>
              <Text
                style={[styles.tableCell, styles.predictionCell(item.prediksi)]}
              >
                {item.prediksi}
              </Text>
              <Text style={styles.tableCell}>{item.persentase_disiplin}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderAttendanceData = () => {
    if (!attendanceData || attendanceData.length === 0) {
      return (
        <Text style={styles.noDataText}>
          Tidak ada data kehadiran untuk rentang ini
        </Text>
      );
    }

    return (
      <View>
        {attendanceData.map((grp) => (
          <View key={grp.mapel} style={styles.mapelContainer}>
            <Text style={styles.mapelTitle}>
              {grp.mapel} — Sesi: {grp.sessionCount}
            </Text>

            <ScrollView horizontal>
              <View>
                <View
                  style={[styles.tableHeader, { backgroundColor: "#f1f8e9" }]}
                >
                  <Text style={[styles.tableCell, styles.cellSmall]}>NISN</Text>
                  <Text style={[styles.tableCell, styles.cellMedium]}>
                    Nama
                  </Text>
                  <Text style={[styles.tableCell, styles.cellSmall]}>
                    Kelas
                  </Text>
                  {grp.sessions.map((d) => (
                    <Text key={d} style={[styles.tableCell, styles.cellDate]}>
                      {d}
                    </Text>
                  ))}
                  <Text style={[styles.tableCell, styles.cellSmall]}>
                    Ringk.
                  </Text>
                </View>

                {grp.students.map((s) => (
                  <View key={s.nisn} style={styles.tableRow}>
                    <Text style={[styles.tableCell, styles.cellSmall]}>
                      {s.nisn}
                    </Text>
                    <Text style={[styles.tableCell, styles.cellMedium]}>
                      {s.nama}
                    </Text>
                    <Text style={[styles.tableCell, styles.cellSmall]}>
                      {s.kelas}
                    </Text>
                    {grp.sessions.map((d) => (
                      <Text key={d} style={[styles.tableCell, styles.cellDate]}>
                        {s.statusByDate && s.statusByDate[d]
                          ? s.statusByDate[d]
                          : "-"}
                      </Text>
                    ))}
                    <Text style={[styles.tableCell, styles.cellSmall]}>
                      {s.hadirSummary}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>
          </View>
        ))}
      </View>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Prediksi Kedisiplinan Siswa</Text>

      <View style={styles.formContainer}>
        <Text style={styles.label}>Rentang Tanggal</Text>

        <View style={styles.dateRow}>
          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowStartPicker(true)}
          >
            <Text style={{ color: "#000", fontSize: 16 }}>
              {formatDate(startDate)}
            </Text>
          </TouchableOpacity>

          <Text style={styles.dateSeparator}>s/d</Text>

          <TouchableOpacity
            style={styles.dateInput}
            onPress={() => setShowEndPicker(true)}
          >
            <Text style={{ color: "#000", fontSize: 16 }}>
              {formatDate(endDate)}
            </Text>
          </TouchableOpacity>
        </View>

        {showStartPicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={handleDateChange(setStartDate, setShowStartPicker)}
          />
        )}

        {showEndPicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            onChange={handleDateChange(setEndDate, setShowEndPicker)}
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="Kelas (opsional)"
          value={kelas}
          onChangeText={setKelas}
        />

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            gap: 8,
          }}
        >
          <TouchableOpacity
            style={[styles.button, { flex: 1, marginRight: 6 }]}
            onPress={handlePredict}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Tampilkan Data</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              { flex: 1, marginHorizontal: 6, backgroundColor: "#1976d2" },
            ]}
            onPress={handleExportCSV}
            disabled={!attendanceData || attendanceData.length === 0}
          >
            <Text style={styles.buttonText}>Export CSV</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.button,
              { flex: 1, marginLeft: 6, backgroundColor: "#388e3c" },
            ]}
            onPress={handleRunPrediction}
            disabled={loading || !attendanceData || attendanceData.length === 0}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Prediksi Kedisiplinan</Text>
            )}
          </TouchableOpacity>
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        {/* Tampilkan data hasil filter (grouped per mapel) */}
        {attendanceData && attendanceData.length > 0 && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultHeader}>Data Kehadiran (Preview)</Text>
            {renderAttendanceData()}
          </View>
        )}

        {/* Hasil prediksi (setelah menekan Prediksi Kedisiplinan) */}
        {results && (
          <View style={styles.resultContainer}>
            <Text style={styles.resultHeader}>Hasil Prediksi</Text>
            {renderPredictionTable()}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f0f4f7",
  },
  header: {
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    color: "#2e7d32",
    padding: 20,
    backgroundColor: "#fff",
    elevation: 2,
  },
  formContainer: {
    padding: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  dateInput: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  dateSeparator: {
    fontSize: 16,
    marginHorizontal: 10,
    color: "#555",
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
    backgroundColor: "#fff",
  },
  button: {
    backgroundColor: "#2e7d32",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  errorText: {
    color: "#c62828",
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
  },
  resultContainer: {
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    elevation: 2,
  },
  resultHeader: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#2e7d32",
    textAlign: "center",
  },
  tableContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#e8f5e9",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  tableCell: {
    flex: 1,
    padding: 10,
    textAlign: "center",
    fontSize: 11,
    minWidth: 70,
  },
  headerCell: {
    fontWeight: "bold",
    backgroundColor: "#c8e6c9",
  },
  predictionCell: (prediction) => ({
    fontWeight: "bold",
    backgroundColor:
      prediction === "Tinggi"
        ? "#e8f5e9"
        : prediction === "Sedang"
        ? "#fff8e1"
        : "#ffebee",
    color:
      prediction === "Tinggi"
        ? "#2e7d32"
        : prediction === "Sedang"
        ? "#f57f17"
        : "#c62828",
    padding: 8,
    borderRadius: 4,
  }),
  noDataText: {
    textAlign: "center",
    padding: 20,
    color: "#666",
    fontStyle: "italic",
  },
  mapelContainer: {
    marginBottom: 16,
  },
  mapelTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#2e7d32",
  },
  cellSmall: {
    minWidth: 80,
    padding: 8,
  },
  cellMedium: {
    minWidth: 140,
    padding: 8,
  },
  cellDate: {
    minWidth: 110,
    padding: 8,
    textAlign: "center",
  },
});
