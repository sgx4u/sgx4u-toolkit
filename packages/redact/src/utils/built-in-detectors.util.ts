import { aadhaarDetector } from "../aadhaar-detector/aadhaar-detector.js";
import { creditCardDetector } from "../credit-card-detector/credit-card-detector.js";
import { emailDetector } from "../email-detector/email-detector.js";
import { IpAddressDetector } from "../ip-address-detector/ip-address-detector.js";
import { PanDetector } from "../pan-detector/pan-detector.js";

import { AePhoneNumberDetector } from "../phone-number-detectors/ae-phone-number-detector.js";
import { AuPhoneNumberDetector } from "../phone-number-detectors/au-phone-number-detector.js";
import { DePhoneNumberDetector } from "../phone-number-detectors/de-phone-number-detector.js";
import { E164PhoneNumberDetector } from "../phone-number-detectors/e164-phone-number-detector.js";
import { FrPhoneNumberDetector } from "../phone-number-detectors/fr-phone-number-detector.js";
import { GbPhoneNumberDetector } from "../phone-number-detectors/gb-phone-number-detector.js";
import { InPhoneNumberDetector } from "../phone-number-detectors/in-phone-number-detector.js";
import { NanpPhoneNumberDetector } from "../phone-number-detectors/nanp-phone-number-detector.js";
import { SgPhoneNumberDetector } from "../phone-number-detectors/sg-phone-number-detector.js";
import { anthropicApiKeyDetector } from "../secret-detectors/anthropic-api-key-detector.js";
import { AwsAccessKeyIdDetector } from "../secret-detectors/aws-access-key-id-detector.js";
import { GitHubTokenDetector } from "../secret-detectors/github-token-detector.js";
import { googleApiKeyDetector } from "../secret-detectors/google-api-key-detector.js";
import { JwtDetector } from "../secret-detectors/jwt-detector.js";
import { openAiApiKeyDetector } from "../secret-detectors/openai-api-key-detector.js";
import { privateKeyDetector } from "../secret-detectors/private-key-detector.js";
import { slackTokenDetector } from "../secret-detectors/slack-token-detector.js";
import { slackWebhookUrlDetector } from "../secret-detectors/slack-webhook-url-detector.js";
import { stripeApiKeyDetector } from "../secret-detectors/stripe-api-key-detector.js";
import { UpiIdDetector } from "../upi-id-detector/upi-id-detector.js";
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
        openAiApiKeyDetector,
        anthropicApiKeyDetector,
        AwsAccessKeyIdDetector,
        GitHubTokenDetector,
        stripeApiKeyDetector,
        slackWebhookUrlDetector,
        slackTokenDetector,
        googleApiKeyDetector,
        JwtDetector,
    ],
    email: [emailDetector],
    creditCard: [creditCardDetector],
    aadhaar: [aadhaarDetector],
    pan: [PanDetector],
    upiId: [UpiIdDetector],
    phone: [
        E164PhoneNumberDetector,
        InPhoneNumberDetector,
        NanpPhoneNumberDetector,
        GbPhoneNumberDetector,
        DePhoneNumberDetector,
        FrPhoneNumberDetector,
        AuPhoneNumberDetector,
        SgPhoneNumberDetector,
        AePhoneNumberDetector,
    ],
    ipAddress: [IpAddressDetector],
};
