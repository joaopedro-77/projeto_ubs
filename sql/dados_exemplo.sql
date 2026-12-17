-- Dados FICTÍCIOS de exemplo, os mesmos do protótipo (api/medicamentos.json).
-- Rodar depois do schema.sql:  psql -h localhost -U ubs_app -d ubs -f sql/dados_exemplo.sql
SET client_encoding = 'UTF8';

INSERT INTO ubs (id, codigo, nome) VALUES
  (1, 'matinha', 'UBS Matinha'),
  (2, 'ipanema', 'UBS Ipanema');

INSERT INTO medicamento (id, nome, apresentacao) VALUES
  (1, 'Losartana 50 mg', 'Comprimido'),
  (2, 'Hidroclorotiazida 25 mg', 'Comprimido'),
  (3, 'Enalapril 10 mg', 'Comprimido'),
  (4, 'Anlodipino 5 mg', 'Comprimido'),
  (5, 'Captopril 25 mg', 'Comprimido'),
  (6, 'Metformina 850 mg', 'Comprimido'),
  (7, 'Glibenclamida 5 mg', 'Comprimido'),
  (8, 'Insulina NPH 100 UI/mL', 'Frasco 10 mL'),
  (9, 'Insulina regular 100 UI/mL', 'Frasco 10 mL'),
  (10, 'Sinvastatina 20 mg', 'Comprimido'),
  (11, 'AAS 100 mg', 'Comprimido'),
  (12, 'Levotiroxina 50 mcg', 'Comprimido'),
  (13, 'Omeprazol 20 mg', 'Cápsula'),
  (14, 'Amoxicilina 500 mg', 'Cápsula'),
  (15, 'Amoxicilina 250 mg/5 mL', 'Suspensão oral'),
  (16, 'Azitromicina 500 mg', 'Comprimido'),
  (17, 'Cefalexina 500 mg', 'Cápsula'),
  (18, 'Albendazol 400 mg', 'Comprimido'),
  (19, 'Dipirona 500 mg', 'Comprimido'),
  (20, 'Dipirona gotas 500 mg/mL', 'Frasco 10 mL'),
  (21, 'Paracetamol 500 mg', 'Comprimido'),
  (22, 'Paracetamol gotas 200 mg/mL', 'Frasco 15 mL'),
  (23, 'Ibuprofeno 600 mg', 'Comprimido'),
  (24, 'Prednisona 20 mg', 'Comprimido'),
  (25, 'Loratadina 10 mg', 'Comprimido'),
  (26, 'Salbutamol spray 100 mcg', 'Aerossol'),
  (27, 'Sulfato ferroso 40 mg', 'Comprimido'),
  (28, 'Ácido fólico 5 mg', 'Comprimido'),
  (29, 'Sais de reidratação oral', 'Envelope'),
  (30, 'Fluoxetina 20 mg', 'Cápsula'),
  (31, 'Sertralina 50 mg', 'Comprimido'),
  (32, 'Clonazepam 2 mg', 'Comprimido');

-- estoque: (ubs_id, medicamento_id, quantidade) — ubs 1 = Matinha, 2 = Ipanema
INSERT INTO estoque (ubs_id, medicamento_id, quantidade) VALUES
  (1, 1, 740), (2, 1, 340),
  (1, 2, 420), (2, 2, 0),
  (1, 3, 0), (2, 3, 1090),
  (1, 4, 310), (2, 4, 280),
  (1, 5, 150), (2, 5, 90),
  (1, 6, 900), (2, 6, 610),
  (1, 7, 0), (2, 7, 0),
  (1, 8, 24), (2, 8, 12),
  (1, 9, 6), (2, 9, 0),
  (1, 10, 380), (2, 10, 410),
  (1, 11, 500), (2, 11, 120),
  (1, 12, 160), (2, 12, 0),
  (1, 13, 300), (2, 13, 450),
  (1, 14, 210), (2, 14, 0),
  (1, 15, 0), (2, 15, 14),
  (1, 16, 0), (2, 16, 30),
  (1, 17, 120), (2, 17, 200),
  (1, 18, 60), (2, 18, 45),
  (1, 19, 800), (2, 19, 650),
  (1, 20, 40), (2, 20, 22),
  (1, 21, 600), (2, 21, 0),
  (1, 22, 18), (2, 22, 30),
  (1, 23, 250), (2, 23, 190),
  (1, 24, 90), (2, 24, 140),
  (1, 25, 110), (2, 25, 0),
  (1, 26, 8), (2, 26, 15),
  (1, 27, 300), (2, 27, 280),
  (1, 28, 0), (2, 28, 160),
  (1, 29, 70), (2, 29, 55),
  (1, 30, 240), (2, 30, 180),
  (1, 31, 0), (2, 31, 95),
  (1, 32, 130), (2, 32, 100);

-- Como os ids acima foram escritos à mão, avisamos o PostgreSQL de onde continuar a numeração.
-- Sem isso, o próximo medicamento cadastrado tentaria usar o id 1 e daria erro.
SELECT setval(pg_get_serial_sequence('ubs', 'id'), (SELECT MAX(id) FROM ubs));
SELECT setval(pg_get_serial_sequence('medicamento', 'id'), (SELECT MAX(id) FROM medicamento));
