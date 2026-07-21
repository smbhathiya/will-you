import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer"

const styles = StyleSheet.create({
  page: { padding: 48, backgroundColor: "#241132", color: "#FFF3E8" },
  title: { fontSize: 22, marginBottom: 16, fontWeight: 700 },
  row: { flexDirection: "row", marginBottom: 8 },
  label: { width: 90, color: "#C9B8D9" },
  value: { fontWeight: 600 },
})

export function DatePDF({
  date,
  time,
  food,
  recipientName,
}: {
  date: string
  time: string
  food: string
  recipientName?: string
}) {
  return (
    <Document>
      <Page size="A6" style={styles.page}>
        <Text style={styles.title}>It&apos;s a date!</Text>
        {recipientName && <Text style={{ marginBottom: 12 }}>{recipientName}</Text>}
        <View style={styles.row}>
          <Text style={styles.label}>Date</Text>
          <Text style={styles.value}>{date}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Time</Text>
          <Text style={styles.value}>{time}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Food</Text>
          <Text style={styles.value}>{food}</Text>
        </View>
      </Page>
    </Document>
  )
}
