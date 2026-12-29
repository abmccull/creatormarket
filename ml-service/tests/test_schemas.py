from datetime import datetime, timezone

import pytest
from pydantic import ValidationError

from models.schemas import AudienceDemographics, EngagementMetrics


def _demographics(**overrides):
    data = {
        "age_18_24": 0.2,
        "age_25_34": 0.3,
        "age_35_44": 0.2,
        "age_45_54": 0.2,
        "age_55_plus": 0.1,
        "gender_male": 0.4,
        "gender_female": 0.5,
        "gender_other": 0.1,
        "location_us": 0.6,
        "location_eu": 0.2,
        "location_asia": 0.1,
        "location_other": 0.1,
    }
    data.update(overrides)
    return data


def test_engagement_metrics_reject_negative_followers():
    with pytest.raises(ValidationError):
        EngagementMetrics(
            follower_count=-1,
            avg_views=10,
            avg_likes=1,
            avg_comments=1,
            engagement_rate=0.1,
            growth_rate=0.0,
            video_frequency=1,
        )


def test_audience_demographics_accept_valid_percentages():
    demo = AudienceDemographics(**_demographics())
    assert demo.age_25_34 == 0.3


def test_audience_demographics_reject_out_of_range_values():
    with pytest.raises(ValidationError):
        AudienceDemographics(**_demographics(age_18_24=1.5))
