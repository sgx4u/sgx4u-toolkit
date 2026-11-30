import { aadhaarDetector } from "../aadhaar-detector/aadhaar-detector.js";
import { creditCardDetector } from "../credit-card-detector/credit-card-detector.js";
import { emailDetector } from "../email-detector/email-detector.js";
import { IPAddressDetector } from "../ip-address-detector/ip-address-detector.js";
import { PANDetector } from "../pan-detector/pan-detector.js";

import { AEPhoneNumberDetector } from "../phone-number-detectors/ae-phone-number-detector.js";
import { AUPhoneNumberDetector } from "../phone-number-detectors/au-phone-number-detector.js";
import { DEPhoneNumberDetector } from "../phone-number-detectors/de-phone-number-detector.js";
import { E164PhoneNumberDetector } from "../phone-number-detectors/e164-phone-number-detector.js";
import { FRPhoneNumberDetector } from "../phone-number-detectors/fr-phone-number-detector.js";
import { GBPhoneNumberDetector } from "../phone-number-detectors/gb-phone-number-detector.js";
import { INPhoneNumberDetector } from "../phone-number-detectors/in-phone-number-detector.js";
import { NANPPhoneNumberDetector } from "../phone-number-detectors/nanp-phone-number-detector.js";
import { SGPhoneNumberDetector } from "../phone-number-detectors/sg-phone-number-detector.js";
import { anthropicAPIKeyDetector } from "../secret-detectors/anthropic-api-key-detector.js";
import { AWSAccessKeyIDDetector } from "../secret-detectors/aws-access-key-id-detector.js";
import { GitHubTokenDetector } from "../secret-detectors/github-token-detector.js";
import { googleAPIKeyDetector } from "../secret-detectors/google-api-key-detector.js";
import { JWTDetector } from "../secret-detectors/jwt-detector.js";
import { openAIAPIKeyDetector } from "../secret-detectors/openai-api-key-detector.js";
import { privateKeyDetector } from "../secret-detectors/private-key-detector.js";
import { slackTokenDetector } from "../secret-detectors/slack-token-detector.js";
import { slackWebhookURLDetector } from "../secret-detectors/slack-webhook-url-detector.js";
import { stripeAPIKeyDetector } from "../secret-detectors/stripe-api-key-detector.js";
import { UPIIDDetector } from "../upi-id-detector/upi-id-detector.js";
import type {
    RedactionDetectorNameType,
    RedactionDetectorType,
} from "../types/redaction-detector.type.js";

/**
 * Built-in detectors behind each name, in tie-break order. A name pulls in
 * every detector it lists, so a caller who wants one detector passes the
 * detector constant instead.
 */
export const builtInDetectorsByName: Readonly<
    Record<RedactionDetectorNameType, readonly RedactionDetectorType[]>
> = {
    secrets: [
        privateKeyDetector,
        openAIAPIKeyDetector,
        anthropicAPIKeyDetector,
        AWSAccessKeyIDDetector,
        GitHubTokenDetector,
        stripeAPIKeyDetector,
        slackWebhookURLDetector,
        slackTokenDetector,
        googleAPIKeyDetector,
        JWTDetector,
    ],
    email: [emailDetector],
    creditCard: [creditCardDetector],
    aadhaar: [aadhaarDetector],
    PAN: [PANDetector],
    UPIID: [UPIIDDetector],
    phone: [
        E164PhoneNumberDetector,
        INPhoneNumberDetector,
        NANPPhoneNumberDetector,
        GBPhoneNumberDetector,
        DEPhoneNumberDetector,
        FRPhoneNumberDetector,
        AUPhoneNumberDetector,
        SGPhoneNumberDetector,
        AEPhoneNumberDetector,
    ],
    ipAddress: [IPAddressDetector],
};
