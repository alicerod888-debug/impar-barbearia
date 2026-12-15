export type Service = { id: string; name: string; description: string; price_text: string; duration_min: number; icon: string; active: boolean; sort_order: number };
export type Professional = { id: string; name: string; active: boolean; sort_order: number };
export type BusinessHour = { weekday: number; is_open: boolean; open_time: string; close_time: string; break_start: string | null; break_end: string | null };
export type Catalog = { configured: boolean; services: Service[]; professionals: Professional[]; hours: BusinessHour[] };
export type Slot = { slot_time: string; professional_id: string };
export type BookingResult = { id: string; code: string; starts_at: string; ends_at: string; professional_name: string; service_name: string };
