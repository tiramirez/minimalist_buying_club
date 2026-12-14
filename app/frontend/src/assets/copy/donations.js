import { DONATION_MAX, TIP_MAX } from '../../config/constants';

export const mainDonation = {
  title: "Philly People of Hope Donation",
  description: "Philly People of Hope is a local, community-led effort to provide fresh groceries, hot meals, and other resources to neighbors experiencing homelessness or food insecurity. The produce, eggs, bread, and other products PanPan donates every week are picked up on Saturday afternoons and given away either as raw ingredients or as nutritious meals prepared by a team of volunteer cooks. Your donations allow PanPan to purchase high quality food from our local suppliers to be donated to community members in need.",
  donationOptions: [
    { label: "No donation", value: 0 },
    { label: "$1", value: 1 },
    { label: "$2", value: 2 },
    { label: "$5", value: 5 },
  ],
  upperBound: DONATION_MAX,
}

export const oldDonation = {
  title: "Sharing Excess Donation",
  description: "Sharing Excess is a nationwide food rescue nonprofit started in Philly by a Drexel student. The produce, eggs, bread, milk, and meat products PanPan donates get picked up and redistributed to free community giveaways on the same day. Your donations will allow PanPan to purchase high quality food from our local suppliers to be given away to the community!",
  donationOptions: [
    { label: "No donation", value: 0 },
    { label: "$1", value: 1 },
    { label: "$2", value: 2 },
    { label: "$5", value: 5 },
  ]
}

export const endofyearDonation = {
  title: "End of Year Tip Jar for PanPan Staff",
  description: "All tips are divided amongst PanPan staff. We don't normally accept tips for the rest of the year. If you've enjoyed the service and work of our staff this year, consider leaving them a tip!",
  donationOptions: [
    { label: "No Tip", value: 0 },
    { label: "$1", value: 1 },
    { label: "$2", value: 2 },
    { label: "$5", value: 5 },
  ],
  upperBound: TIP_MAX,
}
