import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import React, { useMemo, useState } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

type Tab = "home" | "templates" | "expenses" | "payments";

type InvoiceTemplate = {
  id: number;
  name: string;
  tone: string;
  accent: string;
  use: string;
};

type Expense = {
  id: number;
  merchant: string;
  category: string;
  amount: number;
  status: "Matched" | "Needs review";
};

type Payment = {
  id: number;
  client: string;
  invoice: string;
  amount: number;
  daysLate: number;
  risk: "Low" | "Medium" | "High";
};

const templates: InvoiceTemplate[] = [
  { id: 1, name: "Studio Clean", tone: "Minimal", accent: "#1F7A8C", use: "Consultants and agencies" },
  { id: 2, name: "Trade Ledger", tone: "Detailed", accent: "#B83B5E", use: "Contractors and services" },
  { id: 3, name: "Founder Note", tone: "Premium", accent: "#2D6A4F", use: "Retainers and milestones" }
];

const expenses: Expense[] = [
  { id: 1, merchant: "Figma", category: "Software", amount: 49, status: "Matched" },
  { id: 2, merchant: "Trainline", category: "Travel", amount: 86, status: "Needs review" },
  { id: 3, merchant: "AWS", category: "Hosting", amount: 212, status: "Matched" }
];

const payments: Payment[] = [
  { id: 1, client: "Northstar Studio", invoice: "INV-1048", amount: 2400, daysLate: 2, risk: "Low" },
  { id: 2, client: "Apex Build Co", invoice: "INV-1042", amount: 6800, daysLate: 13, risk: "High" },
  { id: 3, client: "Bright Foods", invoice: "INV-1037", amount: 1250, daysLate: 7, risk: "Medium" }
];

const tabs: { id: Tab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: "home", label: "Home", icon: "grid-outline" },
  { id: "templates", label: "Templates", icon: "document-text-outline" },
  { id: "expenses", label: "Expenses", icon: "receipt-outline" },
  { id: "payments", label: "Payments", icon: "time-outline" }
];

const money = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0
});

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [client, setClient] = useState("Northstar Studio");
  const [job, setJob] = useState("Brand system refresh and monthly support");
  const [selectedTemplate, setSelectedTemplate] = useState(templates[0]);

  const expenseTotal = useMemo(() => expenses.reduce((sum, item) => sum + item.amount, 0), []);
  const pendingTotal = useMemo(() => payments.reduce((sum, item) => sum + item.amount, 0), []);
  const aiLineItems = useMemo(
    () => buildAiLineItems(client, job),
    [client, job]
  );

  return (
    <SafeAreaView style={styles.app}>
      <StatusBar style="dark" />
      <View style={styles.shell}>
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>AI Invoice Pro</Text>
            <Text style={styles.title}>Invoices, expenses, and payments in one calm workspace.</Text>
          </View>
          <Pressable accessibilityLabel="Create invoice" style={styles.iconButton}>
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {activeTab === "home" && (
            <>
              <View style={styles.metricsGrid}>
                <Metric label="Pending" value={money.format(pendingTotal)} icon="hourglass-outline" />
                <Metric label="Expenses" value={money.format(expenseTotal)} icon="wallet-outline" />
                <Metric label="Paid this month" value={money.format(12480)} icon="checkmark-circle-outline" />
              </View>
              <AiComposer
                client={client}
                job={job}
                setClient={setClient}
                setJob={setJob}
                template={selectedTemplate}
                lineItems={aiLineItems}
              />
              <SectionTitle title="Payment Radar" action="Review" />
              <PaymentList limit={2} />
            </>
          )}

          {activeTab === "templates" && (
            <>
              <SectionTitle title="Invoice Templates" action="Preview" />
              {templates.map((template) => (
                <Pressable
                  key={template.id}
                  onPress={() => setSelectedTemplate(template)}
                  style={[
                    styles.templateCard,
                    selectedTemplate.id === template.id && styles.selectedTemplate
                  ]}
                >
                  <View style={[styles.templateAccent, { backgroundColor: template.accent }]} />
                  <View style={styles.templateCopy}>
                    <Text style={styles.cardTitle}>{template.name}</Text>
                    <Text style={styles.muted}>{template.use}</Text>
                  </View>
                  <View style={styles.pill}>
                    <Text style={styles.pillText}>{template.tone}</Text>
                  </View>
                </Pressable>
              ))}
            </>
          )}

          {activeTab === "expenses" && (
            <>
              <SectionTitle title="Smart Expenses" action="Export" />
              {expenses.map((expense) => (
                <View key={expense.id} style={styles.listRow}>
                  <View style={styles.rowIcon}>
                    <Ionicons name="receipt-outline" size={20} color="#1F7A8C" />
                  </View>
                  <View style={styles.rowText}>
                    <Text style={styles.cardTitle}>{expense.merchant}</Text>
                    <Text style={styles.muted}>{expense.category} · {expense.status}</Text>
                  </View>
                  <Text style={styles.amount}>{money.format(expense.amount)}</Text>
                </View>
              ))}
              <Insight text="AI matched 2 expenses to invoices and found 1 travel receipt that needs a client tag." />
            </>
          )}

          {activeTab === "payments" && (
            <>
              <SectionTitle title="Pending Payments" action="Chase" />
              <PaymentList />
              <Insight text="Suggested next step: send a polite reminder to Apex Build Co with the original scope summary attached." />
            </>
          )}
        </ScrollView>

        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                accessibilityLabel={tab.label}
                onPress={() => setActiveTab(tab.id)}
                style={[styles.tabButton, isActive && styles.activeTabButton]}
              >
                <Ionicons name={tab.icon} size={20} color={isActive ? "#FFFFFF" : "#5B6472"} />
                <Text style={[styles.tabLabel, isActive && styles.activeTabLabel]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

function buildAiLineItems(client: string, job: string) {
  const base = client.length > 12 ? 1800 : 1250;
  return [
    { label: job || "Professional services", amount: base },
    { label: "AI-generated project summary and invoice notes", amount: 240 },
    { label: "Expense reconciliation", amount: 160 }
  ];
}

function Metric({ label, value, icon }: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap }) {
  return (
    <View style={styles.metric}>
      <Ionicons name={icon} size={20} color="#B83B5E" />
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.muted}>{label}</Text>
    </View>
  );
}

function AiComposer({
  client,
  job,
  setClient,
  setJob,
  template,
  lineItems
}: {
  client: string;
  job: string;
  setClient: (value: string) => void;
  setJob: (value: string) => void;
  template: InvoiceTemplate;
  lineItems: { label: string; amount: number }[];
}) {
  const total = lineItems.reduce((sum, item) => sum + item.amount, 0);

  return (
    <View style={styles.composer}>
      <View style={styles.composerHeader}>
        <View>
          <Text style={styles.kicker}>AI Draft</Text>
          <Text style={styles.composerTitle}>Create invoice from plain English</Text>
        </View>
        <View style={[styles.templateDot, { backgroundColor: template.accent }]} />
      </View>
      <TextInput
        value={client}
        onChangeText={setClient}
        placeholder="Client name"
        placeholderTextColor="#8A929F"
        style={styles.input}
      />
      <TextInput
        value={job}
        onChangeText={setJob}
        placeholder="Describe the work"
        placeholderTextColor="#8A929F"
        style={[styles.input, styles.largeInput]}
        multiline
      />
      <View style={styles.invoicePreview}>
        <Text style={styles.previewLabel}>{template.name}</Text>
        {lineItems.map((item) => (
          <View key={item.label} style={styles.previewRow}>
            <Text style={styles.previewText}>{item.label}</Text>
            <Text style={styles.previewAmount}>{money.format(item.amount)}</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Draft total</Text>
          <Text style={styles.totalValue}>{money.format(total)}</Text>
        </View>
      </View>
    </View>
  );
}

function SectionTitle({ title, action }: { title: string; action: string }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionHeading}>{title}</Text>
      <Pressable style={styles.textButton}>
        <Text style={styles.textButtonLabel}>{action}</Text>
        <Ionicons name="chevron-forward" size={16} color="#1F7A8C" />
      </Pressable>
    </View>
  );
}

function PaymentList({ limit }: { limit?: number }) {
  return (
    <>
      {payments.slice(0, limit ?? payments.length).map((payment) => (
        <View key={payment.id} style={styles.listRow}>
          <View style={[styles.riskStripe, riskStyle(payment.risk)]} />
          <View style={styles.rowText}>
            <Text style={styles.cardTitle}>{payment.client}</Text>
            <Text style={styles.muted}>{payment.invoice} · {payment.daysLate} days overdue · {payment.risk} risk</Text>
          </View>
          <Text style={styles.amount}>{money.format(payment.amount)}</Text>
        </View>
      ))}
    </>
  );
}

function Insight({ text }: { text: string }) {
  return (
    <View style={styles.insight}>
      <Ionicons name="sparkles-outline" size={20} color="#2D6A4F" />
      <Text style={styles.insightText}>{text}</Text>
    </View>
  );
}

function riskStyle(risk: Payment["risk"]) {
  if (risk === "High") {
    return { backgroundColor: "#B83B5E" };
  }

  if (risk === "Medium") {
    return { backgroundColor: "#D69F45" };
  }

  return { backgroundColor: "#2D6A4F" };
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    backgroundColor: "#F7F4EF"
  },
  shell: {
    flex: 1,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    backgroundColor: "#F7F4EF"
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 16
  },
  kicker: {
    color: "#1F7A8C",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  title: {
    color: "#111827",
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "800",
    letterSpacing: 0,
    maxWidth: 360
  },
  iconButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center"
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 18,
    gap: 16
  },
  metricsGrid: {
    flexDirection: "row",
    gap: 10
  },
  metric: {
    flex: 1,
    minHeight: 112,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 14,
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#ECE4DA"
  },
  metricValue: {
    color: "#111827",
    fontSize: 19,
    fontWeight: "800",
    letterSpacing: 0
  },
  muted: {
    color: "#6B7280",
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0
  },
  composer: {
    backgroundColor: "#111827",
    borderRadius: 8,
    padding: 16,
    gap: 12
  },
  composerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  composerTitle: {
    color: "#FFFFFF",
    fontSize: 20,
    lineHeight: 25,
    fontWeight: "800",
    letterSpacing: 0
  },
  templateDot: {
    width: 18,
    height: 18,
    borderRadius: 9
  },
  input: {
    minHeight: 48,
    borderRadius: 8,
    backgroundColor: "#1F2937",
    color: "#FFFFFF",
    paddingHorizontal: 14,
    fontSize: 15,
    letterSpacing: 0
  },
  largeInput: {
    minHeight: 76,
    paddingTop: 12,
    textAlignVertical: "top"
  },
  invoicePreview: {
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 14,
    gap: 10
  },
  previewLabel: {
    color: "#1F7A8C",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0
  },
  previewRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16
  },
  previewText: {
    flex: 1,
    color: "#374151",
    fontSize: 14,
    lineHeight: 19,
    letterSpacing: 0
  },
  previewAmount: {
    color: "#111827",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: 12,
    flexDirection: "row",
    justifyContent: "space-between"
  },
  totalLabel: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0
  },
  totalValue: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 0
  },
  sectionTitle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4
  },
  sectionHeading: {
    color: "#111827",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: 0
  },
  textButton: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 36
  },
  textButtonLabel: {
    color: "#1F7A8C",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0
  },
  templateCard: {
    minHeight: 92,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#ECE4DA"
  },
  selectedTemplate: {
    borderColor: "#1F7A8C",
    backgroundColor: "#F3FBFC"
  },
  templateAccent: {
    width: 10,
    height: 56,
    borderRadius: 5
  },
  templateCopy: {
    flex: 1,
    gap: 4
  },
  pill: {
    minHeight: 30,
    paddingHorizontal: 10,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EEF2F5"
  },
  pillText: {
    color: "#374151",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0
  },
  listRow: {
    minHeight: 76,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#ECE4DA"
  },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EAF6F8",
    alignItems: "center",
    justifyContent: "center"
  },
  riskStripe: {
    width: 8,
    height: 46,
    borderRadius: 4
  },
  rowText: {
    flex: 1,
    gap: 3
  },
  cardTitle: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0
  },
  amount: {
    color: "#111827",
    fontSize: 15,
    fontWeight: "900",
    letterSpacing: 0
  },
  insight: {
    backgroundColor: "#EAF4EE",
    borderRadius: 8,
    padding: 14,
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start"
  },
  insightText: {
    flex: 1,
    color: "#254336",
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "700",
    letterSpacing: 0
  },
  tabBar: {
    marginHorizontal: 16,
    marginBottom: 18,
    minHeight: 68,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4DDD3",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 8
  },
  tabButton: {
    flex: 1,
    minHeight: 52,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    gap: 3
  },
  activeTabButton: {
    backgroundColor: "#111827"
  },
  tabLabel: {
    color: "#5B6472",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0
  },
  activeTabLabel: {
    color: "#FFFFFF"
  }
});
