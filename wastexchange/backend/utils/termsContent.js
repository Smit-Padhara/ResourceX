/**
 * ResourceX B2B Waste Exchange Marketplace - Buyer Terms & Conditions
 * Version: v2.4-2026
 * Effective Date: January 15, 2026
 * Last Legally Reviewed: October 2026
 */

const TERMS_METADATA = {
  version: 'v2.4-2026',
  effectiveDate: 'January 15, 2026',
  lastUpdated: 'October 18, 2026',
  title: 'ResourceX Industrial Waste & Secondary Material Buyer Terms & Conditions',
  jurisdiction: 'Gujarat, India (Pursuant to Indian Contract Act 1872 & IT Act 2000)'
};

const TERMS_SECTIONS = [
  {
    id: 'responsibilities',
    number: '1',
    title: 'Buyer & Seller Responsibilities',
    content: `1.1. Buyer Eligibility & Credentials: The Buyer warrants that it is a lawfully registered enterprise (proprietorship, partnership, LLP, or company) with active GSTIN and PAN credentials, duly authorized to procure industrial scrap, secondary raw materials, or surplus inventory.
1.2. Environmental Authorizations: Where the purchased materials fall under regulated waste streams (including but not limited to hazardous waste, plastic scrap, electronic waste, used batteries, or rubber tyres), the Buyer warrants that it holds valid Consent to Operate (CTO) and authorization from the relevant State Pollution Control Board (SPCB) or Central Pollution Control Board (CPCB) as a registered recycler, co-processor, or actual user.
1.3. Seller Obligations: The Seller warrants that it holds clear, unencumbered title to the listed materials, free of all liens, hypothecations, or municipal disputes, and is authorized to transfer ownership to the Buyer upon escrow confirmation.`
  },
  {
    id: 'descriptions-quality',
    number: '2',
    title: 'Accuracy of Descriptions, Quality, Quantity & Photos',
    content: `2.1. Representative Data: Material listings, specifications, assay reports, photographs, and moisture or contamination tolerances provided on ResourceX represent the Seller's stated description of the lot.
2.2. Inherent Tolerances: The Buyer acknowledges that secondary raw materials, metal turnings, polymer regrinds, and industrial scraps possess natural physical and chemical variations. Standard industrial weighbridge tolerances (+/- 3% to 5%) apply unless explicit zero-tolerance lot specifications are contractually stipulated.
2.3. As-Is Where-Is Baseline: Unless specifically designated as "Assayed & Lab Certified by ResourceX", transactions are executed on an "as-inspected, where-is" basis, subject to the Buyer's mandatory 48-hour post-delivery inspection rights.`
  },
  {
    id: 'pricing-taxes-charges',
    number: '3',
    title: 'Pricing, Payment Methods, Applicable Taxes & Charges',
    content: `3.1. Currency & Asking Prices: All quotes are stated in Indian Rupees (INR) per specified metric measurement unit (kg, Metric Ton, Liter, Barrel, Piece, Meter).
3.2. Mandatory Escrow Lock: To guarantee buyer protection and seller fulfillment, 100% of the total batch purchase value must be deposited into the ResourceX Escrow Protection account prior to dispatch. Funds remain securely frozen in escrow until physical receipt, weight verification, and preliminary inspection.
3.3. Goods & Services Tax (GST): Prices are exclusive of GST unless explicitly stated otherwise. The Seller must issue a compliant GST Tax Invoice and generate an electronic E-Way Bill matching the HSN classification code of the waste stream.
3.4. Transaction Fees: ResourceX platform escrow facilitation fees are fully disclosed at checkout and included in the escrow deposit breakdown with zero hidden charges.`
  },
  {
    id: 'confirmation-cancellation',
    number: '4',
    title: 'Order Confirmation & Cancellation Policy',
    content: `4.1. Irrevocable Agreement Upon Escrow: Placing a direct purchase order and locking escrow constitutes a legally binding purchase contract between Buyer and Seller.
4.2. Cancellation Prior to Dispatch: The Buyer may request cancellation prior to physical loading or dispatch if the Seller fails to initiate shipment within the agreed dispatch SLA (default 5 business days). In such cases, 100% of escrow funds are refunded to the Buyer.
4.3. Post-Dispatch Cancellation: Once materials have been weighed, loaded, and transit has commenced, orders cannot be arbitrarily cancelled except upon documented proof of severe non-conformity or transit catastrophe.`
  },
  {
    id: 'logistics-freight',
    number: '5',
    title: 'Pickup, Transportation, Delivery & Associated Costs',
    content: `5.1. Delivery Incoterms: Delivery terms (Ex-Works / Seller Facility Pickup vs. Delivered Destination / FOR Destination) are defined in the specific listing. Unless designated as Delivered, freight, insurance, and transit transit permits are the responsibility of the designated logistics partner or Buyer.
5.2. Vehicle & Transit Compliance: All transit vehicles transporting scrap or industrial residue must comply with the Motor Vehicles Act, 1988, carry a valid Pollution Under Control (PUC) certificate, and possess Emergency Information Panels (EIP) if transporting hazardous classifications.
5.3. Demurrage & Detention: If the Buyer fails to unload or weigh delivery vehicles within 6 hours of arrival at destination, demurrage charges shall apply per transporter tariff.`
  },
  {
    id: 'inspection-verification',
    number: '6',
    title: 'Inspection of Materials Before Final Acceptance',
    content: `6.1. 48-Hour Inspection Window: The Buyer is entitled to a 48-hour inspection period from the recorded moment of physical delivery at the destination facility.
6.2. Weight Verification Protocol: Both parties agree that certified automated weighbridge slips (Gross Weight minus Tare Weight) from government-approved or industrial estate electronic weighbridges constitute the primary weight evidence.
6.3. Discrepancy Reporting: In the event of weight shortage exceeding agreed tolerance (+/- 3%) or gross material mismatch (e.g., severe non-metallic slag content exceeding agreed specifications), the Buyer must lodge a discrepancy claim through the ResourceX portal prior to the expiration of the 48-hour window.`
  },
  {
    id: 'returns-refunds-disputes',
    number: '7',
    title: 'Returns, Refunds, Disputes & Complaint Resolution',
    content: `7.1. Escrow Freeze on Dispute: Lodging a formal dispute within the 48-hour window automatically halts the release of escrow funds to the Seller.
7.2. Evidence Submission: The Buyer must submit timestamped high-resolution photos, tare/gross weighbridge receipts, and laboratory assay certificates where chemical purity is in dispute.
7.3. Resolution Tiers: Disputes are resolved through: (a) Mutual Price Adjustment / Credit Note for weight/quality variance; (b) Return of Lot at Seller's freight expense with full escrow refund; or (c) Appointment of an independent certified surveyor.
7.4. Finality: ResourceX platform escrow arbitration determinations are binding for the disbursement of held escrow funds.`
  },
  {
    id: 'environmental-compliance',
    number: '8',
    title: 'Safe Handling, Environmental Compliance & Waste Laws',
    content: `8.1. Statutory Compliance: Both parties must strictly observe the Environment (Protection) Act, 1986; Hazardous and Other Wastes (Management & Transboundary Movement) Rules, 2016; Plastic Waste Management Rules, 2016 (as amended); and E-Waste (Management) Rules, 2022.
8.2. Manifest System: Where required for hazardous or restricted residues, the six-copy waste manifest (Form 10) must be executed, signed, and submitted to the appropriate SPCB/PCC.
8.3. Duty of Care & Indemnification: The Buyer agrees to store, recycle, or dispose of all acquired materials in full compliance with occupational health and environmental standards, and indemnifies ResourceX against any environmental fines, spills, or remediation liabilities arising after delivery.`
  },
  {
    id: 'prohibited-materials',
    number: '9',
    title: 'Prohibited & Restricted Materials and Transactions',
    content: `9.1. Absolute Prohibitions: ResourceX strictly prohibits listings or transactions involving: (a) Radioactive, nuclear, or fissile substances; (b) Unneutralized biological or pathological hospital waste; (c) Unexploded military ordnance, munitions, or ammunition shells; (d) Controlled narcotics or chemical weapons precursors; (e) Ozone-depleting substances prohibited under the Montreal Protocol.
9.2. Circumvention Ban: Users shall not engage in off-platform side-deals, under-invoicing, or sham GST invoice transactions designed to evade taxes or platform escrow governance.`
  },
  {
    id: 'privacy-data',
    number: '10',
    title: 'Privacy & Use of Buyer Information',
    content: `10.1. Data Collection: ResourceX processes Buyer registration data, corporate PAN/GSTIN, delivery addresses, and authorized signatory contacts strictly for verification, tax documentation, escrow administration, and dispute resolution.
10.2. Confidentiality: Non-public commercial data, proprietary manufacturing recipes, and purchase volume aggregations shall not be sold to commercial brokers.
10.3. Regulatory Disclosure: ResourceX reserves the right to share transaction records with statutory authorities (GST authorities, SPCB, CPCB, or law enforcement) when legally mandated by court order or statutory notice.`
  },
  {
    id: 'platform-limitations',
    number: '11',
    title: 'Platform Limitations & Limitation of Liability',
    content: `11.1. Intermediary Role: ResourceX operates as an electronic B2B marketplace and escrow intermediary under Section 79 of the Information Technology Act, 2000. ResourceX is not the manufacturer, transporter, or physical bailee of the materials.
11.2. Limitation of Liability: In no event shall ResourceX, its directors, employees, or affiliates be liable for indirect, punitive, or consequential commercial losses, plant shutdowns, or loss of profits. ResourceX's aggregate financial liability in any claim shall not exceed the facilitation fee earned by ResourceX on the disputed transaction.`
  },
  {
    id: 'grievance-contact',
    number: '12',
    title: 'Contact Details & Grievance Redressal Mechanism',
    content: `12.1. Grievance Officer: In accordance with Information Technology (Intermediary Guidelines and Digital Media Ethics Code) Rules, 2021:
  - Name: Grievance Redressal Officer, ResourceX Compliance Bureau
  - Address: Plot 412, GIDC Industrial Estate, Sachin, Surat, Gujarat 394230, India
  - Email: compliance@resourcex.freedev.app / grievance@resourcex.freedev.app
  - Direct Helpline: +91 (0261) 298-7650 / Toll-Free: 1800-891-WSTX
12.2. SLA for Complaints: All customer complaints, escrow discrepancy notices, or terms violations will be acknowledged within 24 business hours and investigated within 7 working days.`
  }
];

module.exports = {
  TERMS_METADATA,
  TERMS_SECTIONS
};
