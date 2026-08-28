// Unified-System-Authority-Chain-Validator.ts
// SAIA-Class 300 — deterministic authority chain validator.

export interface AuthorityChainPacket {
  packetId: string;
  engineId: string;
  actorId: string;
  authorityPath: string[];
  timestampIso: string;
}

export type AuthorityChainStatus =
  | "CHAIN_VALID"
  | "UNAUTHORIZED_ACTOR"
  | "INVALID_PATH"
  | "TIMESTAMP_ERROR";

export interface AuthorityChainRuling {
  rulingId: string;
  packetId: string;
  status: AuthorityChainStatus;
  details: string;
  issuedAtIso: string;
  issuedByEngineId: string;
}

export interface AuthorityChainConfig {
  engineId: string;
  validAuthorityPath: string[];
  authorizedActors: string[];
}

export class UnifiedSystemAuthorityChainValidator {
  private readonly config: AuthorityChainConfig;

  constructor(config: AuthorityChainConfig) {
    this.config = config;
  }

  public evaluate(packet: AuthorityChainPacket): AuthorityChainRuling {
    const status = this.resolveStatus(packet);

    return {
      rulingId: this.generateRulingId(packet),
      packetId: packet.packetId,
      status,
      details: this.describe(status),
      issuedAtIso: new Date().toISOString(),
      issuedByEngineId: this.config.engineId,
    };
  }

  private resolveStatus(packet: AuthorityChainPacket): AuthorityChainStatus {
    if (!packet.timestampIso) return "TIMESTAMP_ERROR";

    if (!this.config.authorizedActors.includes(packet.actorId)) {
      return "UNAUTHORIZED_ACTOR";
    }

    if (!this.validatePath(packet.authorityPath)) {
      return "INVALID_PATH";
    }

    return "CHAIN_VALID";
  }

  private validatePath(path: string[]): boolean {
    if (!path || path.length === 0) return false;
    return path.every(p => this.config.validAuthorityPath.includes(p));
  }

  private describe(status: AuthorityChainStatus): string {
    switch (status) {
      case "CHAIN_VALID":
        return "Authority chain validated.";
      case "UNAUTHORIZED_ACTOR":
        return "Actor not authorized for this authority chain.";
      case "INVALID_PATH":
        return "Authority path contains invalid hierarchy steps.";
      case "TIMESTAMP_ERROR":
        return "Missing or invalid timestamp.";
    }
  }

  private generateRulingId(packet: AuthorityChainPacket): string {
    return `AUTHCHAIN-${this.config.engineId}-${packet.packetId}-${Date.now()}`;
  }
}

export const DEFAULT_AUTHORITY_CHAIN_CONFIG: AuthorityChainConfig = {
  engineId: "Unified-System-Authority-Chain-Validator-Class-300",
  validAuthorityPath: ["SENTINEL", "AUDITOR", "COUNCIL", "COURT", "ENFORCEMENT"],
  authorizedActors: ["ROOT", "MINISTRY", "SOVEREIGN"],
};
