/**
 * High-fidelity synchronized mobile records and sample datasets.
 */

export const DEFAULT_CONTACTS = [
  { id: 'c-1', contact_name: 'Dr. Sarah Chen', phone_number: '+1 (555) 234-5678', multiple_numbers: ['+1 (555) 234-5678', '+1 (555) 234-5679'], contact_type: 'Work', is_verified_whatsapp: true },
  { id: 'c-2', contact_name: 'Alex Rivera (DevOps Lead)', phone_number: '+1 (555) 345-6789', multiple_numbers: ['+1 (555) 345-6789'], contact_type: 'Work', is_verified_whatsapp: true },
  { id: 'c-3', contact_name: 'Elena Rostova', phone_number: '+1 (555) 456-7890', multiple_numbers: ['+1 (555) 456-7890'], contact_type: 'Mobile', is_verified_whatsapp: false },
  { id: 'c-4', contact_name: 'Marcus Vance', phone_number: '+1 (555) 567-8901', multiple_numbers: ['+1 (555) 567-8901', '+1 (555) 567-8902'], contact_type: 'Personal', is_verified_whatsapp: true },
  { id: 'c-5', contact_name: 'Priya Sharma (Infosec Arch)', phone_number: '+1 (555) 678-9012', multiple_numbers: ['+1 (555) 678-9012'], contact_type: 'Work', is_verified_whatsapp: true },
  { id: 'c-6', contact_name: 'Security Operations Center (SOC)', phone_number: '+1 (800) 555-0199', multiple_numbers: ['+1 (800) 555-0199'], contact_type: 'Emergency', is_verified_whatsapp: false },
  { id: 'c-7', contact_name: 'David Kim (Network Lead)', phone_number: '+1 (555) 789-0123', multiple_numbers: ['+1 (555) 789-0123'], contact_type: 'Work', is_verified_whatsapp: true },
  { id: 'c-8', contact_name: 'Maya Lin (Threat Research)', phone_number: '+1 (555) 890-1234', multiple_numbers: ['+1 (555) 890-1234'], contact_type: 'Mobile', is_verified_whatsapp: true },
  { id: 'c-9', contact_name: 'Jordan Hayes', phone_number: '+1 (555) 901-2345', multiple_numbers: ['+1 (555) 901-2345'], contact_type: 'Personal', is_verified_whatsapp: false },
  { id: 'c-10', contact_name: 'Cyber Incident Dispatch', phone_number: '+1 (888) 555-0911', multiple_numbers: ['+1 (888) 555-0911'], contact_type: 'Emergency', is_verified_whatsapp: false },
  { id: 'c-11', contact_name: 'Lucas Dupont (Cloud Security)', phone_number: '+33 6 12 34 56 78', multiple_numbers: ['+33 6 12 34 56 78'], contact_type: 'Work', is_verified_whatsapp: true },
  { id: 'c-12', contact_name: 'Amina Al-Mansoor', phone_number: '+971 50 123 4567', multiple_numbers: ['+971 50 123 4567'], contact_type: 'Mobile', is_verified_whatsapp: true },
  { id: 'c-13', contact_name: 'Kenji Sato (Kernel Engineer)', phone_number: '+81 90 1234 5678', multiple_numbers: ['+81 90 1234 5678'], contact_type: 'Work', is_verified_whatsapp: true },
  { id: 'c-14', contact_name: 'Rachel Green', phone_number: '+1 (555) 112-3344', multiple_numbers: ['+1 (555) 112-3344'], contact_type: 'Personal', is_verified_whatsapp: false },
]

export const DEFAULT_CALLS = [
  { id: 'cl-1', contact_name: 'Security Operations Center (SOC)', phone_number: '+1 (800) 555-0199', call_type: 'incoming', call_date: 'Today, 15:42', duration_seconds: 345, verified_android: true },
  { id: 'cl-2', contact_name: 'Dr. Sarah Chen', phone_number: '+1 (555) 234-5678', call_type: 'outgoing', call_date: 'Today, 14:15', duration_seconds: 182, verified_android: true },
  { id: 'cl-3', contact_name: 'Priya Sharma (Infosec Arch)', phone_number: '+1 (555) 678-9012', call_type: 'incoming', call_date: 'Today, 11:40', duration_seconds: 520, verified_android: true },
  { id: 'cl-4', contact_name: 'Unknown External Port Probe', phone_number: '+1 (555) 000-9812', call_type: 'missed', call_date: 'Today, 09:05', duration_seconds: 0, verified_android: true },
  { id: 'cl-5', contact_name: 'David Kim (Network Lead)', phone_number: '+1 (555) 789-0123', call_type: 'outgoing', call_date: 'Yesterday, 18:50', duration_seconds: 94, verified_android: true },
  { id: 'cl-6', contact_name: 'Alex Rivera (DevOps Lead)', phone_number: '+1 (555) 345-6789', call_type: 'incoming', call_date: 'Yesterday, 16:30', duration_seconds: 410, verified_android: true },
  { id: 'cl-7', contact_name: 'Elena Rostova', phone_number: '+1 (555) 456-7890', call_type: 'missed', call_date: 'Yesterday, 14:12', duration_seconds: 0, verified_android: true },
  { id: 'cl-8', contact_name: 'Marcus Vance', phone_number: '+1 (555) 567-8901', call_type: 'outgoing', call_date: 'Nov 27, 19:04', duration_seconds: 215, verified_android: true },
  { id: 'cl-9', contact_name: 'Kenji Sato (Kernel Engineer)', phone_number: '+81 90 1234 5678', call_type: 'incoming', call_date: 'Nov 27, 12:20', duration_seconds: 640, verified_android: true },
  { id: 'cl-10', contact_name: 'Cyber Incident Dispatch', phone_number: '+1 (888) 555-0911', call_type: 'incoming', call_date: 'Nov 26, 21:10', duration_seconds: 88, verified_android: true },
  { id: 'cl-11', contact_name: 'Lucas Dupont (Cloud Security)', phone_number: '+33 6 12 34 56 78', call_type: 'outgoing', call_date: 'Nov 26, 17:45', duration_seconds: 154, verified_android: true },
  { id: 'cl-12', contact_name: 'Spam Risk - Robocall', phone_number: '+1 (800) 999-1234', call_type: 'missed', call_date: 'Nov 25, 08:30', duration_seconds: 0, verified_android: true },
]
