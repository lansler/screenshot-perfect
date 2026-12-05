import { describe, expect, it } from 'vitest';
import { profileSchema } from '@/lib/profile-schema';
describe('Profile preferences', () => {
 it('stores the requested display name', () => { expect(profileSchema.parse({ display_name: ' Test User ', preferences: { language: 'zh-TW' } }).display_name).toBe('Test User'); });
 it('stores a preferred language', () => { expect(profileSchema.parse({ display_name: '', preferences: { language: 'en' } }).preferences.language).toBe('en'); });
 it('rejects an unsupported preference language', () => { expect(profileSchema.safeParse({ display_name: '', preferences: { language: 'invalid' } }).success).toBe(false); });
});
