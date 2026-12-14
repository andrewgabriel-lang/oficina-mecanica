-- Cria o banco da oficina mecânica.
-- Atenção: executar de novo apaga e recria as tabelas.
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS oficina_mecanica
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE oficina_mecanica;

DROP TABLE IF EXISTS ordens_servico;
DROP TABLE IF EXISTS mecanicos;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  senha_hash VARCHAR(100) NOT NULL
);

CREATE TABLE mecanicos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  especialidade VARCHAR(80) NOT NULL,
  telefone VARCHAR(20) NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE ordens_servico (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_nome VARCHAR(100) NOT NULL,
  veiculo VARCHAR(100) NOT NULL,
  placa VARCHAR(7) NOT NULL,
  descricao TEXT NOT NULL,
  valor DECIMAL(10,2) NOT NULL,
  data_entrada DATE NOT NULL,
  concluida BOOLEAN NOT NULL DEFAULT FALSE,
  cep VARCHAR(8) NULL,
  endereco VARCHAR(200) NULL,
  mecanico_id INT NOT NULL,
  CONSTRAINT fk_ordem_mecanico FOREIGN KEY (mecanico_id)
    REFERENCES mecanicos (id) ON DELETE RESTRICT ON UPDATE CASCADE
);

-- Usuário de teste (fictício): admin@oficina.com / oficina123
INSERT INTO usuarios (nome, email, senha_hash) VALUES
  ('Administrador', 'admin@oficina.com', '$2b$10$Onrzqwgk8LcRLA0eA9aCqORfhCmiBOcgwUR4lsg7vHwCia4mHC36u');

INSERT INTO mecanicos (nome, especialidade, telefone, ativo) VALUES
  ('Carlos Pereira', 'Motor', '(65) 99999-1001', TRUE),
  ('Marina Souza', 'Elétrica', '(65) 99999-1002', TRUE),
  ('João Batista', 'Suspensão e freios', '(65) 99999-1003', FALSE);

INSERT INTO ordens_servico
  (cliente_nome, veiculo, placa, descricao, valor, data_entrada, concluida, cep, endereco, mecanico_id) VALUES
  ('Ana Lima', 'Fiat Uno 2012', 'ABC1D23', 'Troca de óleo e filtros', 220.00, '2026-12-01', TRUE, NULL, NULL, 1),
  ('Bruno Alves', 'VW Gol 2018', 'QWE4R56', 'Revisão do sistema elétrico', 380.50, '2026-12-07', FALSE, NULL, NULL, 2),
  ('Carla Mendes', 'Chevrolet Onix 2021', 'JKL7M89', 'Troca das pastilhas de freio', 310.00, '2026-12-10', FALSE, NULL, NULL, 1);
