import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography } from '../../theme/colors';
import { INITIAL_WORKER_LEADS } from '../../data/mockData';
import { WorkerLead } from '../../types';
import { SupabaseService } from '../../services/supabaseService';
import { AudioService } from '../../services/audioService';

import { LocationService } from '../../services/locationService';

interface WorkerFeedScreenProps {
  onAcceptJob: (lead: WorkerLead) => void;
  onOpenKyc?: () => void;
  onOpenAccount?: () => void;
}

export const WorkerFeedScreen: React.FC<WorkerFeedScreenProps> = ({
  onAcceptJob,
  onOpenKyc,
  onOpenAccount,
}) => {
  const [isAcceptingJobs, setIsAcceptingJobs] = useState(true);
  const [leads, setLeads] = useState<WorkerLead[]>(INITIAL_WORKER_LEADS);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState(0);

  // Stop audio when screen unmounts
  useEffect(() => {
    return () => {
      AudioService.stopSound();
    };
  }, []);

  // Load real leads from Supabase and listen to live incoming leads
  React.useEffect(() => {
    SupabaseService.getPendingBookings().then((realLeads) => {
      if (realLeads && realLeads.length > 0) {
        setLeads(realLeads);
      }
    });

    const unsubscribe = SupabaseService.subscribeToIncomingLeads((newLead) => {
      setLeads((prev) => [newLead, ...prev.filter((l) => l.id !== newLead.id)]);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleAcceptLead = async (lead: WorkerLead) => {
    await AudioService.stopSound();
    await SupabaseService.acceptJob(lead.id);
    onAcceptJob(lead);
  };

  const toggleVoiceNote = async (lead: WorkerLead) => {
    if (playingVoiceId === lead.id) {
      await AudioService.stopSound();
      setPlayingVoiceId(null);
      setAudioProgress(0);
    } else {
      setPlayingVoiceId(lead.id);
      setAudioProgress(0.1);

      if (lead.voiceNoteUrl) {
        await AudioService.playSound(
          lead.voiceNoteUrl,
          () => {
            setPlayingVoiceId(null);
            setAudioProgress(0);
          },
          (pos, dur) => {
            setAudioProgress(dur > 0 ? pos / dur : 0);
          }
        );
      } else {
        // Fallback for seed mock leads without audio URL
        let count = 0;
        const interval = setInterval(() => {
          count++;
          setAudioProgress(count / 4);
          if (count >= 4) {
            clearInterval(interval);
            setPlayingVoiceId(null);
            setAudioProgress(0);
          }
        }, 800);
      }
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      {/* Context Header & Status */}
      <View style={styles.dashboardHeader}>
        <Text style={styles.dashboardTitle}>Worker Dashboard</Text>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>
            {isAcceptingJobs ? 'ACCEPTING JOBS' : 'OFFLINE'}
          </Text>
          <Switch
            value={isAcceptingJobs}
            onValueChange={setIsAcceptingJobs}
            trackColor={{ false: Colors.surfaceContainerHighest, true: Colors.secondaryContainer }}
            thumbColor={Colors.onPrimary}
          />
        </View>
      </View>

      {/* Today's Summary Card */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryCol}>
          <Text style={styles.summaryColLabel}>JOBS COMPLETED</Text>
          <Text style={styles.summaryColValue}>3</Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryCol}>
          <Text style={styles.summaryColLabel}>CASH COLLECTED</Text>
          <Text style={styles.summaryColValue}>PKR 4,500</Text>
        </View>
      </View>

      {/* KYC & Verification Fast Action Banner */}
      {onOpenKyc && (
        <TouchableOpacity
          style={styles.kycActionBanner}
          activeOpacity={0.8}
          onPress={onOpenKyc}
        >
          <View style={styles.kycBannerIconWrapper}>
            <MaterialIcons name="security" size={22} color={Colors.primary} />
          </View>
          <View style={styles.kycBannerTextWrap}>
            <Text style={styles.kycBannerTitle}>KP-TEVTA Ustad Verification</Text>
            <Text style={styles.kycBannerSubtitle}>
              Upload CNIC & Trade Certificate for priority lead allocation
            </Text>
          </View>
          <MaterialIcons name="chevron-right" size={22} color={Colors.primary} />
        </TouchableOpacity>
      )}

      {/* Live Leads Section Header */}
      <View style={styles.feedHeader}>
        <View style={styles.feedTitleWrap}>
          <Text style={styles.feedTitle}>Available Jobs Near You ({leads.length})</Text>
          <View style={styles.livePulseDot} />
        </View>
        <Text style={styles.feedSubtitle}>Peshawar live dispatch radar</Text>
      </View>

      {/* Leads List */}
      <View style={styles.leadsList}>
        {leads.map((lead) => {
          const isPlaying = playingVoiceId === lead.id;

          return (
            <View
              key={lead.id}
              style={[
                styles.leadCard,
                lead.isUrgent && styles.leadCardUrgent,
              ]}
            >
              {/* Lead Top Row */}
              <View style={styles.leadHeader}>
                <View style={styles.leadIconAndCategory}>
                  <View style={styles.leadIconCircle}>
                    <MaterialIcons
                      name={lead.icon as any}
                      size={20}
                      color={Colors.primary}
                    />
                  </View>
                  <View>
                    <Text style={styles.leadCategoryName}>{lead.serviceCategory}</Text>
                    <Text style={styles.leadMeta}>
                      {lead.timeAgo} • {LocationService.getFormattedDistance('Hayatabad Phase 6', lead.locality)}
                    </Text>
                  </View>
                </View>

                {lead.isUrgent && (
                  <View style={styles.urgentBadge}>
                    <Text style={styles.urgentBadgeText}>URGENT</Text>
                  </View>
                )}
              </View>

              {/* Locality & Customer problem */}
              <View style={styles.locationRow}>
                <MaterialIcons name="location-on" size={16} color={Colors.outline} />
                <Text style={styles.locationText}>{lead.locality}</Text>
              </View>

              <View style={styles.customerNoteBox}>
                <Text style={styles.customerNoteText}>"{lead.customerNote}"</Text>
              </View>

              {/* Playable Voice Note Pill */}
              {lead.hasVoiceNote && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => toggleVoiceNote(lead)}
                  style={styles.voiceNotePill}
                >
                  <View style={styles.playIconCircle}>
                    <MaterialIcons
                      name={isPlaying ? 'pause' : 'play-arrow'}
                      size={16}
                      color={Colors.onPrimary}
                    />
                  </View>
                  <Text style={styles.voiceNoteLabel}>
                    Customer Voice Note ({lead.voiceDuration})
                  </Text>
                  <View style={styles.audioBarWrap}>
                    <View
                      style={[
                        styles.audioBarFill,
                        {
                          width: isPlaying
                            ? `${Math.max(15, Math.min(100, Math.round(audioProgress * 100)))}%`
                            : '20%',
                        },
                      ]}
                    />
                  </View>
                </TouchableOpacity>
              )}

              {/* Pricing & Accept CTA */}
              <View style={styles.leadFooter}>
                <View>
                  <Text style={styles.estimatedEarningLabel}>Estimated Pay</Text>
                  <Text style={styles.estimatedEarningValue}>{lead.price}</Text>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleAcceptLead(lead)}
                  style={styles.acceptJobBtn}
                >
                  <MaterialIcons name="check" size={18} color={Colors.onPrimary} />
                  <Text style={styles.acceptJobBtnText}>Accept Job</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: Spacing.marginMobile,
    paddingTop: 14,
    paddingBottom: 32,
    gap: 16,
  },
  dashboardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dashboardTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primary,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toggleLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.onSurfaceVariant,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
  },
  summaryColLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.onSurfaceVariant,
    letterSpacing: 0.6,
    marginBottom: 4,
  },
  summaryColValue: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.primary,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: Colors.surfaceContainerHigh,
  },
  kycActionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryContainer,
    borderRadius: Radius.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.primary,
    gap: 12,
  },
  kycBannerIconWrapper: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kycBannerTextWrap: {
    flex: 1,
  },
  kycBannerTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primary,
  },
  kycBannerSubtitle: {
    fontSize: 11,
    color: Colors.onSurfaceVariant,
    marginTop: 2,
    lineHeight: 14,
  },
  feedHeader: {
    gap: 2,
  },
  feedTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  feedTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
  livePulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.secondaryContainer,
  },
  feedSubtitle: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
  },
  leadsList: {
    gap: 14,
  },
  leadCard: {
    backgroundColor: Colors.surfaceContainerLowest,
    borderRadius: Radius.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.surfaceContainerHighest,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: 10,
  },
  leadCardUrgent: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.secondaryContainer,
  },
  leadHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leadIconAndCategory: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  leadIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leadCategoryName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.primary,
  },
  leadMeta: {
    fontSize: 11,
    color: Colors.onSurfaceVariant,
  },
  urgentBadge: {
    backgroundColor: Colors.errorContainer,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Radius.full,
  },
  urgentBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.onErrorContainer,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.onSurface,
  },
  customerNoteBox: {
    backgroundColor: Colors.surfaceContainerLow,
    padding: 10,
    borderRadius: Radius.md,
  },
  customerNoteText: {
    fontSize: 12,
    color: Colors.onSurfaceVariant,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  voiceNotePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.surfaceContainer,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: Radius.full,
    alignSelf: 'flex-start',
  },
  playIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  voiceNoteLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primary,
  },
  audioBarWrap: {
    width: 40,
    height: 3,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: 2,
    overflow: 'hidden',
  },
  audioBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  leadFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.surfaceContainerLow,
  },
  estimatedEarningLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  estimatedEarningValue: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
  },
  acceptJobBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: Radius.full,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  acceptJobBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.onPrimary,
  },
});
