import test from 'node:test';
import assert from 'node:assert/strict';
import {
  haversineDistanceMeters,
  detectDuplicateComplaint,
  calculateEligibleReward,
  canTransitionComplaintStatus,
  aggregateByWard,
  statusToWorkflowStep,
} from './civicLogic';

test('haversineDistanceMeters computes realistic distance inside Ambernath', () => {
  const d = haversineDistanceMeters(19.2089, 73.1865, 19.2098, 73.1865);
  assert.ok(d > 90 && d < 110, `Expected ~100m, got ${d}`);
});

test('detectDuplicateComplaint flags nearby active complaint with same category', () => {
  const existing = [
    {
      id: 'c1',
      ticketNumber: 'MBA-2026-1001',
      lat: 19.2089,
      lng: 73.1865,
      category: 'roads' as const,
      status: 'reported' as const,
      title: 'Deep pothole near Shiv Mandir road',
    },
  ];

  const dup = detectDuplicateComplaint({ lat: 19.2092, lng: 73.1866, category: 'roads' }, existing);
  assert.equal(dup.isDuplicate, true);
  assert.equal(dup.matchedTicket, 'MBA-2026-1001');

  const diffCat = detectDuplicateComplaint({ lat: 19.2092, lng: 73.1866, category: 'water' }, existing);
  assert.equal(diffCat.isDuplicate, false);

  const farAway = detectDuplicateComplaint({ lat: 19.218, lng: 73.198, category: 'roads' }, existing);
  assert.equal(farAway.isDuplicate, false);
});

test('calculateEligibleReward respects verification, duplicates, and available pool funds', () => {
  assert.deepEqual(
    calculateEligibleReward({
      impactLevel: 'basic',
      citizenVerified: true,
      duplicateFlag: false,
      remainingPoolInr: 500,
    }),
    { eligible: true, amount: 0, reason: 'Verified basic civic complaint' }
  );

  assert.equal(
    calculateEligibleReward({
      impactLevel: 'high',
      citizenVerified: true,
      duplicateFlag: false,
      remainingPoolInr: 500,
    }).amount,
    100
  );

  assert.equal(
    calculateEligibleReward({
      impactLevel: 'high',
      citizenVerified: true,
      duplicateFlag: true,
      remainingPoolInr: 500,
    }).eligible,
    false
  );

  assert.equal(
    calculateEligibleReward({
      impactLevel: 'basic',
      citizenVerified: false,
      duplicateFlag: false,
      remainingPoolInr: 500,
    }).eligible,
    false
  );

  assert.equal(
    calculateEligibleReward({
      impactLevel: 'high',
      citizenVerified: true,
      duplicateFlag: false,
      remainingPoolInr: 50,
    }).eligible,
    false
  );
});

test('canTransitionComplaintStatus enforces RBAC workflow steps', () => {
  assert.equal(canTransitionComplaintStatus('resolved', 'citizen_verified', 'citizen'), true);
  assert.equal(canTransitionComplaintStatus('reported', 'rewarded', 'citizen'), false);
  assert.equal(canTransitionComplaintStatus('assigned', 'in_progress', 'volunteer'), true);
  assert.equal(canTransitionComplaintStatus('reported', 'rewarded', 'volunteer'), false);
  assert.equal(canTransitionComplaintStatus('citizen_verified', 'rewarded', 'admin'), true);
  assert.equal(statusToWorkflowStep('rewarded'), 8);
});

test('aggregateByWard summarizes counts and approved rewards accurately', () => {
  const summary = aggregateByWard([
    { ward: 'Ward 1 - North', status: 'rewarded', rewardAmount: 100, rewardStatus: 'approved' },
    { ward: 'Ward 1 - North', status: 'reported', rewardAmount: 0, rewardStatus: 'pending' },
    { ward: 'Ward 2 - Station', status: 'resolved', rewardAmount: 0, rewardStatus: 'pending' },
  ]);

  assert.equal(summary.length, 2);
  assert.equal(summary[0].shortWard, 'Ward 1');
  assert.equal(summary[0].total, 2);
  assert.equal(summary[0].resolved, 1);
  assert.equal(summary[0].pending, 1);
  assert.equal(summary[0].rewards, 100);
});
