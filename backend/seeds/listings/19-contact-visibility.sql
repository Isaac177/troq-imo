UPDATE owners SET whatsapp_number = '+243991230001' WHERE id = 'seed-owner-goma-immo' AND whatsapp_number IS NULL;
UPDATE owners SET whatsapp_number = '+243991230002' WHERE id = 'seed-owner-goma-motors' AND whatsapp_number IS NULL;
UPDATE owners SET whatsapp_number = '+243991230003' WHERE id = 'seed-owner-goma-indiv1' AND whatsapp_number IS NULL;
UPDATE owners SET whatsapp_number = '+243991230004' WHERE id = 'seed-owner-goma-maison' AND whatsapp_number IS NULL;

UPDATE listings SET hide_address = true, hide_phone = false WHERE id = 'seed-lst-goma-apartments-1';
UPDATE listings SET hide_address = false, hide_phone = true WHERE id = 'seed-lst-goma-apartments-2';
UPDATE listings SET hide_address = true, hide_phone = true WHERE id = 'seed-lst-goma-cars-1';
UPDATE listings SET hide_address = false, hide_phone = false WHERE id = 'seed-lst-goma-cars-2';
UPDATE listings SET hide_address = false, hide_phone = false WHERE id = 'seed-lst-goma-cars-3';
UPDATE listings SET hide_address = true, hide_phone = false WHERE id = 'seed-lst-goma-fashion-1';
