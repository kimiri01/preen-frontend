// ESLint 설정: AGENTS.md의 프론트엔드 규칙 중 도구로 검사할 수 있는 것을 담았습니다.
// VS Code(ESLint 확장)와 IntelliJ가 이 파일을 자동으로 읽어서 편집기에 경고를 보여 줍니다.
// 실행: npm run lint
import fs from 'node:fs'
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import pluginQuery from '@tanstack/eslint-plugin-query'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

/** `../` 상대 경로 대신 `@/` 경로를 씁니다. */
const noRelativeParent = {
  regex: '^\\.\\./',
  message:
    '`../` 대신 `@/`로 시작하는 경로를 쓰세요. (AGENTS.md 1. 디렉터리와 import)',
}

/** 다른 기능의 코드는 그 기능의 public.ts에서만 가져옵니다. */
const otherFeatureInternals = (currentFeature) => ({
  regex: currentFeature
    ? `^@/features/(?!${currentFeature}/)[^/]+/(?!public$).+`
    : '^@/features/[^/]+/(?!public$).+',
  message:
    '다른 기능의 내부 파일은 직접 import하지 말고 `@/features/<기능>/public`에서 가져오세요.',
})

const features = fs.existsSync('src/features')
  ? fs
      .readdirSync('src/features', { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  : []

export default defineConfig([
  globalIgnores(['dist', 'coverage']),

  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
    },
    plugins: {
      'react-hooks': reactHooks,
      '@tanstack/query': pluginQuery,
    },
    rules: {
      // React 훅 규칙
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // Query Key에 queryFn에서 쓰는 조건이 빠지면 경고 (AGENTS.md 5. 서버 상태)
      '@tanstack/query/exhaustive-deps': 'warn',
      // any 대신 unknown을 쓰고 좁힙니다 (AGENTS.md 7. 코드 스타일)
      '@typescript-eslint/no-explicit-any': 'warn',
      'no-restricted-imports': [
        'warn',
        { patterns: [noRelativeParent, otherFeatureInternals(null)] },
      ],
    },
  },

  // 컴포넌트·훅은 이름을 붙여 export합니다. export default는 쓰지 않습니다. (AGENTS.md 2. 이름 규칙)
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'warn',
        {
          selector: 'ExportDefaultDeclaration',
          message:
            '`export default` 대신 `export function`처럼 이름을 붙여 export하세요.',
        },
      ],
    },
  },

  // common은 features를 import하지 않습니다.
  {
    files: ['src/common/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'warn',
        {
          patterns: [
            noRelativeParent,
            {
              regex: '^@/features/',
              message: '`src/common`은 `src/features`를 import하지 않습니다.',
            },
          ],
        },
      ],
    },
  },

  // 기능 폴더 안에서는 자기 기능의 파일은 자유롭게, 다른 기능은 public.ts로만 가져옵니다.
  ...features.map((feature) => ({
    files: [`src/features/${feature}/**/*.{ts,tsx}`],
    rules: {
      'no-restricted-imports': [
        'warn',
        { patterns: [noRelativeParent, otherFeatureInternals(feature)] },
      ],
    },
  })),
])
