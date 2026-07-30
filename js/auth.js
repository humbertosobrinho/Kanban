/**
 * js/auth.js - Módulo de Autenticação JWT Simulado (Client-Side com SubtleCrypto)
 * Gerencia cadastro, login, geração e validação de tokens JWT HMAC-SHA256 e hashes de senha.
 */

const USERS_STORAGE_KEY = 'kanbanflow_users';
const TOKEN_STORAGE_KEY = 'kanbanflow_token';
const JWT_SECRET_KEY_STATIC = 'kanbanflow_secret_key_static_2026';

const AuthModule = {
  /**
   * Converte uma string de texto em Hash SHA-256 (hexadecimal) via SubtleCrypto
   */
  async hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  },

  /**
   * Converte ArrayBuffer para string Base64URL
   */
  arrayBufferToBase64Url(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },

  /**
   * Converte objeto ou string para Base64URL
   */
  stringToBase64Url(str) {
    const base64 = btoa(unescape(encodeURIComponent(str)));
    return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },

  /**
   * Decodifica string Base64URL para texto original
   */
  base64UrlToString(base64Url) {
    let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    return decodeURIComponent(escape(atob(base64)));
  },

  /**
   * Gera a assinatura HMAC-SHA256 via SubtleCrypto
   */
  async generateHMACSignature(dataString) {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(JWT_SECRET_KEY_STATIC);
    
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signatureBuffer = await crypto.subtle.sign(
      'HMAC',
      cryptoKey,
      encoder.encode(dataString)
    );

    return this.arrayBufferToBase64Url(signatureBuffer);
  },

  /**
   * Gera um Token JWT completo (header.payload.signature)
   */
  async generateJWT(payload) {
    const header = { alg: 'HS256', typ: 'JWT' };

    const encodedHeader = this.stringToBase64Url(JSON.stringify(header));
    const encodedPayload = this.stringToBase64Url(JSON.stringify(payload));

    const unsignedToken = `${encodedHeader}.${encodedPayload}`;
    const signature = await this.generateHMACSignature(unsignedToken);

    return `${unsignedToken}.${signature}`;
  },

  /**
   * Decodifica um token JWT e retorna o payload como Objeto JS
   */
  decodeJWT(token) {
    try {
      if (!token) return null;
      const parts = token.split('.');
      if (parts.length !== 3) return null;

      const payloadStr = this.base64UrlToString(parts[1]);
      return JSON.parse(payloadStr);
    } catch (e) {
      console.error('Erro ao decodificar token JWT:', e);
      return null;
    }
  },

  /**
   * Obtém a lista de usuários cadastrados do localStorage
   */
  async getUsers() {
    try {
      const raw = localStorage.getItem(USERS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  },

  /**
   * Salva a lista de usuários no localStorage
   */
  async saveUsers(users) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  },

  /**
   * Cadastra um novo usuário com senha em hash SHA-256
   */
  async registerUser(name, email, password) {
    const users = await this.getUsers();
    const normalizedEmail = email.trim().toLowerCase();

    // Validação de e-mail único
    const exists = users.find(u => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      throw new Error('Já existe uma conta registrada com este e-mail.');
    }

    const passwordHash = await this.hashPassword(password);
    const newUser = {
      id: 'usr_' + Date.now(),
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    await this.saveUsers(users);

    // Faz login automático gerando o JWT
    return await this.loginUser(normalizedEmail, password);
  },

  /**
   * Autentica o usuário e salva o token JWT no localStorage
   */
  async loginUser(email, password) {
    const users = await this.getUsers();
    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await this.hashPassword(password);

    const user = users.find(u => u.email.toLowerCase() === normalizedEmail && u.passwordHash === passwordHash);
    if (!user) {
      throw new Error('E-mail ou senha incorretos.');
    }

    const now = Math.floor(Date.now() / 1000);
    const exp = now + 7200; // Expiração em 2 horas (7200 segundos)

    const payload = {
      sub: user.id,
      name: user.name,
      email: user.email,
      iat: now,
      exp: exp
    };

    const token = await this.generateJWT(payload);
    localStorage.setItem(TOKEN_STORAGE_KEY, token);

    return user;
  },

  /**
   * Desconecta o usuário removendo o token do localStorage
   */
  async logoutUser() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  },

  /**
   * Verifica se existe um token JWT armazenado e dentro do prazo de validade (2h)
   */
  isTokenValid() {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return false;

    const payload = this.decodeJWT(token);
    if (!payload || !payload.exp) return false;

    const now = Math.floor(Date.now() / 1000);
    return payload.exp > now;
  },

  /**
   * Obtém as informações do usuário autenticado no momento
   */
  getCurrentUser() {
    if (!this.isTokenValid()) return null;
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const payload = this.decodeJWT(token);
    if (!payload) return null;

    return {
      id: payload.sub,
      name: payload.name,
      email: payload.email
    };
  }
};
