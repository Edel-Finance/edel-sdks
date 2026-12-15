//! Pre-IPO and referral responses retain exact integer atom strings on the wire.

use crate::{
    AsyncApiChannel, EdelClient, EdelError, EdelRealtimeClient, OperationCallParams,
    RealtimeSubscribeFrame,
};
use futures_util::SinkExt;
use serde::Deserialize;
use serde_json::{json, Value};
use tokio_tungstenite::tungstenite::Message;
use uuid::Uuid;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PreIpoStatus {
    Scheduled,
    Open,
    Closing,
    Settling,
    SettledLaunched,
    CancelledRefunding,
    CancelledRefunded,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PreIpoAllocationMode {
    ProRataOversubscribed,
    HardCapFcfs,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum PreIpoDepositStatus {
    Committed,
    Pending,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PreIpoLaunchMarketConfig {
    pub tick_size_atoms: String,
    pub lot_size_atoms: String,
    pub min_price: String,
    pub max_price: String,
    pub min_quantity: String,
    pub max_quantity: String,
    pub min_notional_atoms: String,
    pub market_order_price_band_bps: u16,
    pub maker_fee_rate_hundredths_bps: u64,
    pub taker_fee_rate_hundredths_bps: u64,
    pub category: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PreIpoCampaignUpdate {
    pub pre_ipo_campaign_id: String,
    pub total_committed_atoms: String,
    pub participant_count: u64,
    pub oversubscription_ratio_bps: String,
    pub status: PreIpoStatus,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PreIpoAllocation {
    pub pre_ipo_campaign_id: String,
    pub committed_usdcx_atoms: String,
    pub accepted_usdcx_atoms: String,
    pub allocated_token_atoms: String,
    pub refund_usdcx_atoms: String,
    pub purchase_fee_atoms: String,
    pub status: PreIpoStatus,
    pub r#final: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PreIpoDepositReceipt {
    pub pre_ipo_campaign_id: String,
    pub subscription_id: String,
    pub amount_atoms: String,
    pub status: PreIpoDepositStatus,
    pub engine_transfer_id: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReferralRewards {
    pub accrued_atoms: String,
    pub paid_atoms: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReferralSummary {
    pub trading_fee_rewards: ReferralRewards,
    pub pre_ipo_investment_rewards: ReferralRewards,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ReferralAccrualDetails {
    pub base_atoms: String,
    pub share_bps: u16,
    pub payable_atoms: String,
    pub paid: bool,
    pub settled_at_epoch_ms: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PreIpoCampaign {
    pub pre_ipo_campaign_id: String,
    pub total_committed_atoms: String,
    pub participant_count: u64,
    pub oversubscription_ratio_bps: String,
    pub status: PreIpoStatus,
    pub base_asset: String,
    pub quote_asset: String,
    pub base_decimals: u32,
    pub offering_price_atoms: String,
    pub total_tokens_atoms: String,
    pub raise_goal_atoms: String,
    pub soft_cap_atoms: String,
    pub min_deposit_atoms: String,
    pub max_deposit_per_account_atoms: Option<String>,
    pub allocation_mode: PreIpoAllocationMode,
    pub purchase_fee_bps: u16,
    pub start_at: String,
    pub end_at: String,
    pub launched_market_id: Option<String>,
    pub launch_market_config: PreIpoLaunchMarketConfig,
}

#[derive(Debug, Clone, PartialEq, Eq, Deserialize)]
#[serde(
    tag = "source",
    rename_all = "snake_case",
    rename_all_fields = "camelCase"
)]
pub enum ReferralAccrual {
    TradingFee {
        pre_ipo_campaign_id: (),
        #[serde(flatten)]
        details: ReferralAccrualDetails,
    },
    PreIpoInvestment {
        pre_ipo_campaign_id: String,
        #[serde(flatten)]
        details: ReferralAccrualDetails,
    },
}

fn check_id(value: &str, name: &str) -> Result<(), EdelError> {
    if !(1..=128).contains(&value.len()) || !value.bytes().all(|c| c.is_ascii_graphic()) {
        return Err(EdelError::InvalidParameter(format!("invalid {name}")));
    }
    Ok(())
}

fn check_campaign(id: &str) -> Result<(), EdelError> {
    let uuid = id
        .strip_prefix("pic_")
        .and_then(|raw| Uuid::parse_str(raw).ok());
    if !uuid.is_some_and(|uuid| format!("pic_{uuid}") == id) {
        return Err(EdelError::InvalidParameter(
            "invalid preIpoCampaignId".into(),
        ));
    }
    Ok(())
}

fn account_query(account_id: Option<&str>) -> Result<OperationCallParams, EdelError> {
    let mut params = OperationCallParams::default();
    if let Some(id) = account_id {
        check_id(id, "accountId")?;
        params.query.push(("accountId".into(), id.into()));
    }
    Ok(params)
}

fn campaign_params(id: &str) -> Result<OperationCallParams, EdelError> {
    check_campaign(id)?;
    Ok(OperationCallParams {
        path_params: [("preIpoCampaignId".into(), id.into())].into(),
        ..Default::default()
    })
}

impl EdelClient {
    pub async fn list_pre_ipo_campaigns(&self) -> Result<Vec<PreIpoCampaign>, EdelError> {
        let data = self
            .operations()
            .list_pre_ipo_campaigns(Default::default())
            .await?;
        Ok(serde_json::from_value(data)?)
    }

    pub async fn get_pre_ipo_campaign(&self, id: &str) -> Result<PreIpoCampaign, EdelError> {
        let data = self
            .operations()
            .get_pre_ipo_campaign(campaign_params(id)?)
            .await?;
        Ok(serde_json::from_value(data)?)
    }

    /// Keep a durable key for each authorized deposit. Reuse it for retries of that deposit.
    pub async fn deposit_pre_ipo_campaign(
        &self,
        id: &str,
        amount_atoms: &str,
        idempotency_key: &str,
        account_id: Option<&str>,
    ) -> Result<PreIpoDepositReceipt, EdelError> {
        let mut params = campaign_params(id)?;
        check_id(idempotency_key, "Idempotency-Key")?;
        if !(1..=38).contains(&amount_atoms.len())
            || amount_atoms.starts_with('0')
            || !amount_atoms.bytes().all(|c| c.is_ascii_digit())
        {
            return Err(EdelError::InvalidParameter("invalid amountAtoms".into()));
        }
        let mut body = json!({"amountAtoms": amount_atoms});
        if let Some(account) = account_id {
            check_id(account, "accountId")?;
            body["accountId"] = json!(account);
        }
        params.body = Some(body);
        params.idempotency_key = Some(idempotency_key.into());
        let data = self.operations().deposit_pre_ipo_campaign(params).await?;
        Ok(serde_json::from_value(data)?)
    }

    pub async fn get_pre_ipo_allocations(
        &self,
        account_id: Option<&str>,
    ) -> Result<Vec<PreIpoAllocation>, EdelError> {
        let data = self
            .operations()
            .get_pre_ipo_allocations(account_query(account_id)?)
            .await?;
        Ok(serde_json::from_value(data)?)
    }

    pub async fn get_referral_summary(
        &self,
        account_id: Option<&str>,
    ) -> Result<ReferralSummary, EdelError> {
        let data = self
            .operations()
            .get_referral_summary(account_query(account_id)?)
            .await?;
        Ok(serde_json::from_value(data)?)
    }

    pub async fn get_referral_accruals(
        &self,
        account_id: Option<&str>,
    ) -> Result<Vec<ReferralAccrual>, EdelError> {
        let data = self
            .operations()
            .get_referral_accruals(account_query(account_id)?)
            .await?;
        Ok(serde_json::from_value(data)?)
    }
}

impl EdelRealtimeClient {
    /// Send a new ticket. Read frames until auth_ok for the requested account.
    pub async fn authenticate(&mut self, ticket: &str) -> Result<(), EdelError> {
        if ticket.trim().is_empty() {
            return Err(EdelError::InvalidParameter(
                "a realtime ticket is required".into(),
            ));
        }
        let auth = json!({"op": "auth", "ticket": ticket});
        self.ws.send(Message::Text(auth.to_string().into())).await?;
        Ok(())
    }

    /// Omit the cursor on first subscribe. Resume at the last applied sequence plus one.
    pub async fn subscribe_pre_ipo_campaign(
        &mut self,
        id: &str,
        from_sequence: Option<u64>,
    ) -> Result<(), EdelError> {
        check_campaign(id)?;
        let frame = RealtimeSubscribeFrame::new(
            AsyncApiChannel::PreIpoCampaign.as_str(),
            Some(id.to_owned()),
            None,
        );
        self.subscribe_pre_ipo(frame, from_sequence).await
    }

    pub async fn subscribe_pre_ipo_allocation(
        &mut self,
        account_id: &str,
        from_sequence: Option<u64>,
    ) -> Result<(), EdelError> {
        check_id(account_id, "accountId")?;
        if self.authenticated_account.as_deref() != Some(account_id) {
            return Err(EdelError::InvalidParameter(
                "wait for auth_ok for this account".into(),
            ));
        }
        let frame = RealtimeSubscribeFrame::new(
            AsyncApiChannel::PreIpoAllocation.as_str(),
            None,
            Some(account_id.to_owned()),
        );
        self.subscribe_pre_ipo(frame, from_sequence).await
    }

    async fn subscribe_pre_ipo(
        &mut self,
        frame: RealtimeSubscribeFrame,
        from_sequence: Option<u64>,
    ) -> Result<(), EdelError> {
        let Some(sequence) = from_sequence else {
            return self.subscribe(&frame).await;
        };
        if !valid_sequence(sequence) {
            return Err(EdelError::InvalidParameter(
                "from_sequence must be a positive safe integer".into(),
            ));
        }
        let mut payload = serde_json::to_value(frame)?;
        payload["fromSequence"] = json!(sequence);
        self.ws
            .send(Message::Text(payload.to_string().into()))
            .await?;
        Ok(())
    }
}

fn valid_sequence(sequence: u64) -> bool {
    (1..(1 << 53)).contains(&sequence)
}

fn is_data(frame: &Value, channel: AsyncApiChannel, visibility: &str) -> bool {
    frame["version"] == "realtime-stream/v1"
        && frame["type"] == "data"
        && frame["sequence"].as_u64().is_some_and(valid_sequence)
        && frame["channel"] == channel.as_str()
        && frame["visibility"] == visibility
}

/// Ignore control frames and updates for other campaigns.
pub fn parse_pre_ipo_campaign(
    frame: &Value,
    pre_ipo_campaign_id: &str,
) -> Result<Option<PreIpoCampaignUpdate>, EdelError> {
    if !is_data(frame, AsyncApiChannel::PreIpoCampaign, "public")
        || frame["marketId"] != pre_ipo_campaign_id
    {
        return Ok(None);
    }
    let event: PreIpoCampaignUpdate = serde_json::from_value(frame["payload"].clone())?;
    check_campaign(&event.pre_ipo_campaign_id)?;
    Ok((event.pre_ipo_campaign_id == pre_ipo_campaign_id).then_some(event))
}

/// Ignore control frames and updates for other accounts.
pub fn parse_pre_ipo_allocation(
    frame: &Value,
    account_id: &str,
) -> Result<Option<PreIpoAllocation>, EdelError> {
    if !is_data(frame, AsyncApiChannel::PreIpoAllocation, "private")
        || frame["accountId"] != account_id
    {
        return Ok(None);
    }
    check_id(account_id, "accountId")?;
    let event: PreIpoAllocation = serde_json::from_value(frame["payload"].clone())?;
    check_campaign(&event.pre_ipo_campaign_id)?;
    Ok(Some(event))
}
