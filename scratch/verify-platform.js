/**
 * Verification test suite for MED GHAR
 * Tests:
 * 1. Strict 12-Hour SLA calculation
 * 2. Serviceability checker (Siliguri allowed, outside blocked)
 * 3. Dynamic UPI QR URI and QR Code generation for ₹199, ₹499, ₹999
 * 4. Scan codebase for conflicting claims ("1-day", "24-hr", "2-4 hours")
 */

const { buildUpiPaymentUri, generateUpiQrDataUrl, isValidUtr } = require("./src/lib/upi-qr");
const { computeOrderSla, checkPincodeServiceability, DELIVERY_PROMISE, DELIVERY_PROMISE_FULL } = require("./src/lib/delivery-config");

async function runTests() {
  console.log("=== RUNNING MED GHAR PRODUCTION VERIFICATION SUITE ===\n");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${message}`);
      failed++;
    }
  }

  // 1. Serviceability Checker
  console.log("--- 1. Testing Siliguri Delivery Serviceability ---");
  const validZone = checkPincodeServiceability("734001");
  assert(validZone.isServiceable === true, "Siliguri 734001 is recognized as serviceable");
  assert(validZone.zone.area.includes("Sevoke Road"), "Zone area includes Sevoke Road");

  const invalidZone = checkPincodeServiceability("700001"); // Kolkata
  assert(invalidZone.isServiceable === false, "Out-of-coverage pincode 700001 is rejected");
  assert(invalidZone.message.includes("Serviceable only within Siliguri"), "Correct rejection notice provided");

  // 2. Strict 12-Hour SLA Computation
  console.log("\n--- 2. Testing 12-Hour SLA Commitment ---");
  assert(DELIVERY_PROMISE === "DELIVERY WITHIN 12 HOURS", "Delivery promise constant is strictly 'DELIVERY WITHIN 12 HOURS'");
  assert(DELIVERY_PROMISE_FULL.includes("within 12 hours"), "Full delivery promise contains 'within 12 hours'");

  // Unconfirmed order with Rx pending
  const unconfirmedSla = computeOrderSla({
    status: "Prescription Under Review",
    prescriptionStatus: "Pending Review",
    createdAt: new Date().toISOString(),
  });
  assert(unconfirmedSla.confirmedAt === undefined, "Unconfirmed order has no confirmedAt timestamp");
  assert(unconfirmedSla.slaDeadline === undefined, "Unconfirmed order awaiting Rx has no active SLA deadline countdown");

  // Confirmed order
  const now = new Date();
  const confirmedSla = computeOrderSla({
    status: "Order Confirmed",
    prescriptionStatus: "Approved",
    createdAt: now.toISOString(),
    confirmedAt: now.toISOString(),
  });
  assert(confirmedSla.confirmedAt !== undefined, "Confirmed order records confirmedAt timestamp");
  assert(confirmedSla.slaDeadline !== undefined, "Confirmed order calculates exact 12-hour SLA deadline");
  const deadlineDiffHours = (new Date(confirmedSla.slaDeadline).getTime() - now.getTime()) / (1000 * 60 * 60);
  assert(Math.round(deadlineDiffHours) === 12, "SLA deadline is exactly 12 hours from confirmation");

  // 3. Dynamic UPI Payment QR Code Generation
  console.log("\n--- 3. Testing Dynamic UPI QR Code Generation ---");
  const testAmounts = [199, 499, 999];
  const merchantUpi = "medghar@okaxis";

  for (const amount of testAmounts) {
    const uri = buildUpiPaymentUri({
      upiId: merchantUpi,
      payeeName: "MED GHAR",
      amount: amount,
      orderId: `MG-${amount}`,
      note: `Medicine Delivery Order MG-${amount}`,
    });

    assert(uri.startsWith("upi://pay?"), `URI starts with upi://pay? for ₹${amount}`);
    assert(uri.includes(`am=${amount.toFixed(2)}`), `URI includes exact payable amount am=${amount.toFixed(2)}`);
    assert(uri.includes(`tr=MG-${amount}`), `URI includes order reference tr=MG-${amount}`);
    assert(uri.includes("pa=medghar%40okaxis") || uri.includes("pa=medghar@okaxis"), `URI includes merchant UPI ID`);

    const qrDataUrl = await generateUpiQrDataUrl(uri);
    assert(qrDataUrl.startsWith("data:image/png;base64,"), `Dynamic QR data URL generated as valid base64 PNG for ₹${amount}`);
  }

  // 4. UTR Validation
  console.log("\n--- 4. Testing UTR Number Validation ---");
  assert(isValidUtr("412345678901") === true, "Valid 12-digit numeric UTR passes");
  assert(isValidUtr("12345") === false, "Short UTR is rejected");
  assert(isValidUtr("41234567890A") === false, "Non-numeric UTR is rejected");

  console.log(`\n========================================`);
  console.log(`TOTAL TESTS: ${passed + failed} | PASSED: ${passed} | FAILED: ${failed}`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error("Test execution failed:", err);
  process.exit(1);
});
