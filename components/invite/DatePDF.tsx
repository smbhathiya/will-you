import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer"

const styles = StyleSheet.create({
  page: {
    padding: 24,
    backgroundColor: "#1A0814",
    color: "#FFF0F5",
    fontFamily: "Helvetica",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
  },
  card: {
    borderWidth: 2,
    borderColor: "#FF2A6D",
    borderRadius: 16,
    padding: 20,
    backgroundColor: "#2D1024",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },
  topBadgeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 42, 109, 0.3)",
    paddingBottom: 8,
    marginBottom: 8,
  },
  badgeText: {
    fontSize: 8,
    fontWeight: "bold",
    color: "#FFD700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  ticketId: {
    fontSize: 8,
    color: "#E0B0CF",
    fontFamily: "Helvetica-Oblique",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 10,
    color: "#FF7597",
    textAlign: "center",
    marginBottom: 12,
  },
  detailsBox: {
    backgroundColor: "rgba(255, 117, 151, 0.1)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 117, 151, 0.2)",
    padding: 12,
    gap: 8,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontSize: 9,
    color: "#E0B0CF",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 11,
    fontWeight: "bold",
    color: "#FFFFFF",
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(255, 42, 109, 0.2)",
    marginVertical: 4,
  },
  footerNote: {
    marginTop: 10,
    fontSize: 8,
    color: "#E0B0CF",
    textAlign: "center",
    lineHeight: 1.3,
  },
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
        <View style={styles.card}>
          {/* Header Ticket Badge */}
          <View style={styles.topBadgeRow}>
            <Text style={styles.badgeText}>DATE RESERVATION PASS</Text>
            <Text style={styles.ticketId}>PASS #LOVE-2026</Text>
          </View>

          {/* Title */}
          <Text style={styles.title}>It&apos;s Official! It&apos;s a Date!</Text>
          <Text style={styles.subtitle}>
            {recipientName ? `Reserved specially for ${recipientName}` : "Reserved for 1 Special Evening"}
          </Text>

          {/* Ticket Details */}
          <View style={styles.detailsBox}>
            <View style={styles.detailRow}>
              <Text style={styles.label}>DATE</Text>
              <Text style={styles.value}>{date}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.label}>TIME</Text>
              <Text style={styles.value}>{time}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <Text style={styles.label}>FOOD & CUISINE</Text>
              <Text style={styles.value}>{food}</Text>
            </View>
          </View>

          {/* Footer Voucher Note */}
          <Text style={styles.footerNote}>
            Valid for 1 unforgettable date filled with smiles, laughter, and great food.
          </Text>
        </View>
      </Page>
    </Document>
  )
}
