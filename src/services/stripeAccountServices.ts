import StripeAccount from '../models/stripeAccount';

export async function createStripeAccount(userId: string | undefined, organizationId: string | undefined, stripeAccountId: string): Promise<StripeAccount> {
  return await StripeAccount.create({
    userId,
    organizationId,
    stripeAccountId
  });
}

export async function getStripeAccountByUserId(userId: string): Promise<StripeAccount | null> {
    try {
        return await StripeAccount.findOne({ where: { userId } });
    } catch (error) {
        return null;
    }
}

export async function getStripeAccountByOrganizationId(organizationId: string): Promise<StripeAccount | null> {
  return await StripeAccount.findOne({ where: { organizationId } });
}

export async function getStripeAccountByStripeAccountId(stripeAccountId: string): Promise<StripeAccount | null> {
  return await StripeAccount.findOne({ where: { stripeAccountId } });
}

export async function updateStripeAccount(id: number, data: Partial<StripeAccount>): Promise<[number, StripeAccount[]]> {
  return await StripeAccount.update(data, { where: { id }, returning: true });
}

export async function deleteStripeAccount(id: number): Promise<number> {
  return await StripeAccount.destroy({ where: { id } });
}

