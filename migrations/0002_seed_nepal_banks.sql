-- Seed all 20 Nepal Class A Commercial Banks & 5-Year Base Rate History

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('rbb', 'Rastriya Banijya Bank', 'RBB', 'Government', 3.86, 0.25, 80, 25, 'Poush 2083: 3.86% base + 0.25% = 4.11% home loan. Falgun 2079 peak base rate was 9.29%.', 'https://www.rbb.com.np/content/rate-of-interest');
DELETE FROM bank_base_rate_history WHERE bank_id = 'rbb';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('rbb', '2021 (Ash 78)', 1, 5.41);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('rbb', '2022 (Ash 79)', 2, 7.63);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('rbb', '2023 Peak (Fal 79)', 3, 9.29);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('rbb', '2024 (Ash 81)', 4, 6.71);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('rbb', '2025 (Ashw 82)', 5, 4.54);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('rbb', '2026 (Poush 83)', 6, 3.86);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('nbl', 'Nepal Bank Limited', 'NBL', 'Government', 4.32, 0, 80, 25, 'Poush 2083: 4.32% base, offering 4.32% home loan; Ashad 2080 base rate was 9.92%.', 'https://nepalbank.com.np/interest-rate');
DELETE FROM bank_base_rate_history WHERE bank_id = 'nbl';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nbl', '2021 (Ash 78)', 1, 5.73);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nbl', '2022 (Ash 79)', 2, 7.99);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nbl', '2023 (Ash 80)', 3, 9.92);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nbl', '2024 (Ash 81)', 4, 7.97);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nbl', '2025 (Ashw 82)', 5, 5.16);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nbl', '2026 (Poush 83)', 6, 4.32);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('nimb', 'Nepal Investment Mega Bank', 'NIMB', 'Private', 4.39, 0, 80, 25, 'Poush 2083: 4.39% base, offering 4.39% home loan; Poush–Falgun 2079 peak ~10.20%.', 'https://www.nimb.com.np/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'nimb';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nimb', '2021 (Ash 78)', 1, 5.74);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nimb', '2022 (Ash 79)', 2, 8.59);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nimb', '2023 Peak (79/80)', 3, 10.2);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nimb', '2024 (Ash 81)', 4, 7.69);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nimb', '2025 (Ashw 82)', 5, 5.56);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nimb', '2026 (Poush 83)', 6, 4.39);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('nabil', 'Nabil Bank Limited', 'NABIL', 'Private', 4.25, 0.5, 80, 25, 'Poush 2083: 4.25% base + 0.50% = 4.75% home loan; Poush 2079 Q2 peak was 10.10%.', 'https://www.nabilbank.com/individual/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'nabil';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nabil', '2021 (Ash 78)', 1, 5.86);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nabil', '2022 (Ash 79)', 2, 8.77);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nabil', '2023 Peak (Pou 79)', 3, 10.1);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nabil', '2024 (Ash 81)', 4, 7.63);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nabil', '2025 (Ashw 82)', 5, 5.58);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nabil', '2026 (Poush 83)', 6, 4.25);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('pcbl', 'Prime Commercial Bank', 'PCBL', 'Private', 4.8, 0, 80, 25, 'Poush 2083: 4.80% base, offering 4.80% home loan; Poush 2079 peak was 11.34%.', 'https://www.primebank.com.np/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'pcbl';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('pcbl', '2021 (Ash 78)', 1, 7.05);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('pcbl', '2022 (Ash 79)', 2, 9.99);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('pcbl', '2023 Peak (Pou 79)', 3, 11.34);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('pcbl', '2024 (Ash 81)', 4, 8.49);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('pcbl', '2025 (Ashw 82)', 5, 5.8);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('pcbl', '2026 (Poush 83)', 6, 4.8);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('adbl', 'Agricultural Development Bank', 'ADBL', 'Government', 4.6, 0, 80, 25, 'Poush 2083: 4.60% base, offering 4.60% home loan; Poush 2079 peak was 11.06%.', 'https://adbl.gov.np/en/base-rate');
DELETE FROM bank_base_rate_history WHERE bank_id = 'adbl';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('adbl', '2021 (Ash 78)', 1, 7.13);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('adbl', '2022 (Ash 79)', 2, 8.9);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('adbl', '2023 Peak (Pou 79)', 3, 11.06);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('adbl', '2024 (Ash 81)', 4, 8.09);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('adbl', '2025 (Ashw 82)', 5, 5.42);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('adbl', '2026 (Poush 83)', 6, 4.6);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('ebl', 'Everest Bank Limited', 'EBL', 'Joint Venture', 4.19, 1, 80, 25, 'Poush 2083: 4.19% base + 1.00% = 5.19% home loan; Poush 2079 peak was 10.17%.', 'https://everestbankltd.com/interest-rates/');
DELETE FROM bank_base_rate_history WHERE bank_id = 'ebl';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('ebl', '2021 (Ash 78)', 1, 6.99);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('ebl', '2022 (Ash 79)', 2, 8.82);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('ebl', '2023 Peak (Pou 79)', 3, 10.17);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('ebl', '2024 (Ash 81)', 4, 7.29);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('ebl', '2025 (Ashw 82)', 5, 4.86);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('ebl', '2026 (Poush 83)', 6, 4.19);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('nica', 'NIC Asia Bank Limited', 'NICA', 'Private', 5.46, 0, 80, 25, 'Poush 2083: 5.46% base, offering 5.46% home loan; Poush 2079 peak was 11.02%.', 'https://www.nicasiabank.com/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'nica';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nica', '2021 (Ash 78)', 1, 6.84);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nica', '2022 (Ash 79)', 2, 9.25);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nica', '2023 Peak (Pou 79)', 3, 11.02);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nica', '2024 (Ash 81)', 4, 9.19);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nica', '2025 (Ashw 82)', 5, 6.6);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nica', '2026 (Poush 83)', 6, 5.46);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('sanima', 'Sanima Bank Limited', 'SANIMA', 'Private', 4.56, 1, 80, 25, 'Poush 2083: 4.56% base + 1.00% = 5.56% home loan; FY 2079/80 peak was 10.15%.', 'https://www.sanimabank.com/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'sanima';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sanima', '2021 (Ash 78)', 1, 6.34);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sanima', '2022 (Ash 79)', 2, 9.71);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sanima', '2023 Peak (79/80)', 3, 10.15);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sanima', '2024 (Ash 81)', 4, 7.83);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sanima', '2025 (Ashw 82)', 5, 5.59);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sanima', '2026 (Poush 83)', 6, 4.56);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('prvu', 'Prabhu Bank Limited', 'PRVU', 'Private', 4.95, 1, 80, 25, 'Poush 2083: 4.95% base + 1.00% = 5.95% home loan; FY 2079/80 was 10.16%.', 'https://www.prabhubank.com/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'prvu';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('prvu', '2021 (Ash 78)', 1, 6.88);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('prvu', '2022 (Ash 79)', 2, 9.24);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('prvu', '2023 (Ash 80)', 3, 10.16);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('prvu', '2024 (Ash 81)', 4, 8.02);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('prvu', '2025 (Ashw 82)', 5, 5.75);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('prvu', '2026 (Poush 83)', 6, 4.95);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('gbime', 'Global IME Bank Limited', 'GBIME', 'Private', 4.53, 1, 80, 25, 'Poush 2083: 4.53% base + 1.00% = 5.53% home loan; Ashad 2080 was 10.20%.', 'https://www.globalimebank.com/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'gbime';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('gbime', '2021 (Ash 78)', 1, 6.6);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('gbime', '2022 (Ash 79)', 2, 9.4);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('gbime', '2023 (Ash 80)', 3, 10.2);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('gbime', '2024 (Ash 81)', 4, 8.09);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('gbime', '2025 (Ashw 82)', 5, 5.4);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('gbime', '2026 (Poush 83)', 6, 4.53);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('mbl', 'Machhapuchchhre Bank Limited', 'MBL', 'Private', 4.91, 0.5, 80, 25, 'Poush 2083: 4.91% base + 0.50% = 5.41% home loan; Q3 2079/80 peak ~10.70%.', 'https://www.machbank.com/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'mbl';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('mbl', '2021 (Ash 78)', 1, 7.05);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('mbl', '2022 (Ash 79)', 2, 9.86);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('mbl', '2023 Peak (79/80)', 3, 10.7);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('mbl', '2024 (Ash 81)', 4, 8.26);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('mbl', '2025 (Ashw 82)', 5, 5.8);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('mbl', '2026 (Poush 83)', 6, 4.91);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('nsbi', 'Nepal SBI Bank', 'NSBI', 'Joint Venture', 4.99, 0.5, 80, 25, 'Poush 2083: 4.99% base + 0.50% = 5.49% home loan.', 'https://nsbl.statebank/interest-rates-loans');
DELETE FROM bank_base_rate_history WHERE bank_id = 'nsbi';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nsbi', '2021 (Ash 78)', 1, 6.9);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nsbi', '2022 (Ash 79)', 2, 9.61);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nsbi', '2023 (Ash 80)', 3, 10.25);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nsbi', '2024 (Ash 81)', 4, 8.3);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nsbi', '2025 (Ashw 82)', 5, 5.85);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nsbi', '2026 (Poush 83)', 6, 4.99);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('hbl', 'Himalayan Bank Limited', 'HBL', 'Private', 4.95, 0.5, 80, 25, 'Poush 2083: 4.95% base + 0.50% = 5.45% home loan; Poush–Falgun 2079 peak ~10.86%.', 'https://www.himalayanbank.com/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'hbl';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('hbl', '2021 (Ash 78)', 1, 6.75);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('hbl', '2022 (Ash 79)', 2, 9.88);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('hbl', '2023 Peak (79/80)', 3, 10.86);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('hbl', '2024 (Ash 81)', 4, 9.08);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('hbl', '2025 (Ashw 82)', 5, 6.15);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('hbl', '2026 (Poush 83)', 6, 4.95);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('scb', 'Standard Chartered Bank Nepal', 'SCB', 'Joint Venture', 3.9, 2.09, 75, 25, 'Poush 2083: 3.90% base; 5.99% home loan offer; Poush 2079 peak base was 9.67%.', 'https://www.sc.com/np/important-information/');
DELETE FROM bank_base_rate_history WHERE bank_id = 'scb';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('scb', '2021 (Ash 78)', 1, 5.51);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('scb', '2022 (Ash 79)', 2, 8.81);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('scb', '2023 Peak (Pou 79)', 3, 9.67);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('scb', '2024 (Ash 81)', 4, 6.6);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('scb', '2025 (Ashw 82)', 5, 4.27);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('scb', '2026 (Poush 83)', 6, 3.9);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('lsb', 'Laxmi Sunrise Bank', 'LSB', 'Private', 4.85, 0.5, 80, 25, 'Poush 2083: 4.85% base + 0.50% promo = 5.35% home loan. Official Poush 2079 peak base was 11.37%.', 'https://www.laxmisunrise.com/interest-rates/');
DELETE FROM bank_base_rate_history WHERE bank_id = 'lsb';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('lsb', '2021 (Ash 78)', 1, 7.08);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('lsb', '2022 (Ash 79)', 2, 9.99);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('lsb', '2023 Peak (Pou 79)', 3, 11.37);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('lsb', '2024 (Ash 81)', 4, 8.52);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('lsb', '2025 (Ashw 82)', 5, 5.85);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('lsb', '2026 (Poush 83)', 6, 4.85);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('nmb', 'NMB Bank Limited', 'NMB', 'Private', 4.8, 1.5, 80, 25, 'Poush 2083: 4.80% base (9.99% fixed offer listed on BankByaj); Ashad 2080 was 10.37%.', 'https://www.nmb.com.np/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'nmb';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nmb', '2021 (Ash 78)', 1, 6.85);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nmb', '2022 (Ash 79)', 2, 9.38);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nmb', '2023 (Ash 80)', 3, 10.37);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nmb', '2024 (Ash 81)', 4, 8.42);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nmb', '2025 (Ashw 82)', 5, 5.89);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('nmb', '2026 (Poush 83)', 6, 4.8);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('kbl', 'Kumari Bank Limited', 'KBL', 'Private', 4.82, 1, 80, 25, 'Poush 2083: 4.82% base + 1.00% = 5.82% home loan; Ashad 2080 peak was 10.90%.', 'https://www.kumaribank.com/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'kbl';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('kbl', '2021 (Ash 78)', 1, 7.25);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('kbl', '2022 (Ash 79)', 2, 10.57);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('kbl', '2023 (Ash 80)', 3, 10.9);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('kbl', '2024 (Ash 81)', 4, 8.89);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('kbl', '2025 (Ashw 82)', 5, 5.82);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('kbl', '2026 (Poush 83)', 6, 4.82);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('sbl', 'Siddhartha Bank Limited', 'SBL', 'Private', 4.83, 1.16, 80, 25, 'Poush 2083: 4.83% base; 5.99% home loan offer; Poush 2079 peak base was 10.91%.', 'https://www.siddharthabank.com/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'sbl';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sbl', '2021 (Ash 78)', 1, 6.95);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sbl', '2022 (Ash 79)', 2, 9.45);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sbl', '2023 Peak (Pou 79)', 3, 10.91);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sbl', '2024 (Ash 81)', 4, 8.11);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sbl', '2025 (Ashw 82)', 5, 5.9);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('sbl', '2026 (Poush 83)', 6, 4.83);

INSERT OR REPLACE INTO banks (id, name, short_name, category, current_base_rate, typical_premium, ltv_limit_percent, max_tenure_years, note, source_url) VALUES ('czbil', 'Citizens Bank International', 'CZBIL', 'Private', 4.8, 1.19, 80, 25, 'Poush 2083: 4.80% base; 5.99% home loan offer; Magh 2079 peak base was 11.45%.', 'https://www.ctznbank.com/interest-rates');
DELETE FROM bank_base_rate_history WHERE bank_id = 'czbil';
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('czbil', '2021 (Ash 78)', 1, 7.1);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('czbil', '2022 (Ash 79)', 2, 10.09);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('czbil', '2023 Peak (Magh 79)', 3, 11.45);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('czbil', '2024 (Ash 81)', 4, 8.26);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('czbil', '2025 (Ashw 82)', 5, 5.8);
INSERT INTO bank_base_rate_history (bank_id, period, sort_order, base_rate) VALUES ('czbil', '2026 (Poush 83)', 6, 4.8);

