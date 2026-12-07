export interface CustomerShippingDetails {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
}

export type ShippingValidationErrors = Partial<Record<keyof CustomerShippingDetails, string>>;

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

export function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function normalizePincode(raw: string): string {
  return raw.replace(/\D/g, '').slice(0, 6);
}

export function validateShippingDetails(
  details: CustomerShippingDetails
): ShippingValidationErrors {
  const errors: ShippingValidationErrors = {};

  const name = details.fullName.trim();
  if (!name) {
    errors.fullName = 'Please enter your full name.';
  } else if (name.length < 2) {
    errors.fullName = 'Name must be at least 2 characters.';
  } else if (!/[a-zA-Z]/.test(name)) {
    errors.fullName = 'Please enter a valid name.';
  }

  const phone = normalizeIndianPhone(details.phone);
  if (!phone) {
    errors.phone = 'Please enter your 10-digit mobile number.';
  } else if (!/^[6-9]\d{9}$/.test(phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number (starts with 6–9).';
  }

  const addr1 = details.addressLine1.trim();
  if (!addr1) {
    errors.addressLine1 = 'Please enter your house/flat no., building & street.';
  } else if (addr1.length < 8) {
    errors.addressLine1 = 'Address is too short — include street or landmark.';
  }

  const city = details.city.trim();
  if (!city) {
    errors.city = 'Please enter your city or town.';
  } else if (city.length < 2) {
    errors.city = 'Enter a valid city name.';
  }

  if (!details.state.trim()) {
    errors.state = 'Please select your state.';
  }

  const pin = normalizePincode(details.pincode);
  if (!pin) {
    errors.pincode = 'Please enter your 6-digit pincode.';
  } else if (!/^[1-9]\d{5}$/.test(pin)) {
    errors.pincode = 'Enter a valid 6-digit Indian pincode (e.g. 562114).';
  }

  return errors;
}
