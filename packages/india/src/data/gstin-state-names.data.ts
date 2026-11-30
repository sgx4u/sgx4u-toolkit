/**
 * GST state codes accepted by v0.
 *
 * Checked 30 Nov 2026 against the e-invoice master codes
 * (https://einvoice1.gst.gov.in/Others/MasterCodes) and the e-way bill
 * state list (https://docs.ewaybillgst.gov.in/apidocs/state-code.html).
 * Code 28 is absent from both. Code 25 is only on the e-invoice list,
 * under the pre-merger name "Daman and Diu"; 26 is the merged union
 * territory on the e-way bill list. Both map to that merged name here.
 * The lists disagree on 96 versus 99 for other countries, so neither is
 * accepted. Code 21 is "Odisha" on the e-invoice list and "Orissa" on
 * the e-way bill list.
 */
export const gstinStateNameByCode: Readonly<Record<string, string>> = {
    "01": "Jammu and Kashmir",
    "02": "Himachal Pradesh",
    "03": "Punjab",
    "04": "Chandigarh",
    "05": "Uttarakhand",
    "06": "Haryana",
    "07": "Delhi",
    "08": "Rajasthan",
    "09": "Uttar Pradesh",
    "10": "Bihar",
    "11": "Sikkim",
    "12": "Arunachal Pradesh",
    "13": "Nagaland",
    "14": "Manipur",
    "15": "Mizoram",
    "16": "Tripura",
    "17": "Meghalaya",
    "18": "Assam",
    "19": "West Bengal",
    "20": "Jharkhand",
    "21": "Odisha",
    "22": "Chhattisgarh",
    "23": "Madhya Pradesh",
    "24": "Gujarat",
    "25": "Dadra and Nagar Haveli and Daman and Diu",
    "26": "Dadra and Nagar Haveli and Daman and Diu",
    "27": "Maharashtra",
    "29": "Karnataka",
    "30": "Goa",
    "31": "Lakshadweep",
    "32": "Kerala",
    "33": "Tamil Nadu",
    "34": "Puducherry",
    "35": "Andaman and Nicobar",
    "36": "Telangana",
    "37": "Andhra Pradesh",
    "38": "Ladakh",
    "97": "Other Territory",
};
