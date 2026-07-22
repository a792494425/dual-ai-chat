import { type ChangeEvent, type FC } from 'react';
import { Globe, KeyRound, Database, Cpu, Sparkles } from 'lucide-react';
import { isServerProxyTransport } from '../../config/apiTransport';
import { CredentialNotice, SettingsInputGroup } from './SettingsInputGroup';

interface ApiSettingsProps {
  isLoading: boolean;
  openAiApiBaseUrl: string;
  onOpenAiApiBaseUrlChange: (e: ChangeEvent<HTMLInputElement>) => void;
  openAiApiKey: string;
  onOpenAiApiKeyChange: (e: ChangeEvent<HTMLInputElement>) => void;
  openAiCognitoModelId: string;
  onOpenAiCognitoModelIdChange: (e: ChangeEvent<HTMLInputElement>) => void;
  openAiMuseModelId: string;
  onOpenAiMuseModelIdChange: (e: ChangeEvent<HTMLInputElement>) => void;
}

const ApiSettings: FC<ApiSettingsProps> = ({
  isLoading,
  openAiApiBaseUrl,
  onOpenAiApiBaseUrlChange,
  openAiApiKey,
  onOpenAiApiKeyChange,
  openAiCognitoModelId,
  onOpenAiCognitoModelIdChange,
  openAiMuseModelId,
  onOpenAiMuseModelIdChange,
}) => {
  const usesServerProxy = isServerProxyTransport();
  const openAiBaseUrlPlaceholder = usesServerProxy
    ? 'http://host.docker.internal:11434/v1'
    : 'http://localhost:11434/v1';

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <KeyRound size={18} className="text-[var(--amc-text-tertiary)]" />
        <h4 className="amc-section-title">配置</h4>
      </div>

      <div className="rounded-xl border border-[var(--amc-border-secondary)] bg-[var(--amc-bg-primary)]">
        <div className="flex items-start gap-3 p-4">
          <div className="mt-0.5 rounded-lg border border-[var(--amc-border-secondary)] bg-[var(--amc-bg-tertiary)] p-2 text-[var(--amc-text-primary)]">
            <Database size={20} />
          </div>
          <div>
            <h4 className="text-sm font-medium text-[var(--amc-text-primary)]">OpenAI API</h4>
            <p className="mt-0.5 max-w-sm text-xs leading-relaxed text-[var(--amc-text-tertiary)]">
              连接到 OpenAI、Ollama 或 LM Studio 兼容接口。
            </p>
          </div>
        </div>

        <div className="px-4 pb-4 pt-0">
          <div className="space-y-4 rounded-lg border border-[var(--amc-border-primary)] bg-[var(--amc-bg-secondary)] p-4">
            <SettingsInputGroup
              label="API 基地址"
              icon={Globe}
              value={openAiApiBaseUrl}
              onChange={onOpenAiApiBaseUrlChange}
              placeholder={openAiBaseUrlPlaceholder}
              disabled={isLoading}
            />
            {usesServerProxy ? (
              <CredentialNotice>密钥由 Docker 服务端环境变量提供</CredentialNotice>
            ) : (
              <SettingsInputGroup
                label="API 密钥"
                icon={KeyRound}
                value={openAiApiKey}
                onChange={onOpenAiApiKeyChange}
                placeholder="sk-..."
                disabled={isLoading}
                type="password"
              />
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <SettingsInputGroup
                label="Cognito 模型 ID"
                icon={Cpu}
                value={openAiCognitoModelId}
                onChange={onOpenAiCognitoModelIdChange}
                placeholder="gpt-5.5, llama3"
                disabled={isLoading}
                helper="逻辑模型"
              />
              <SettingsInputGroup
                label="Muse 模型 ID"
                icon={Sparkles}
                value={openAiMuseModelId}
                onChange={onOpenAiMuseModelIdChange}
                placeholder="gpt-5.5"
                disabled={isLoading}
                helper="创意模型"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiSettings;
